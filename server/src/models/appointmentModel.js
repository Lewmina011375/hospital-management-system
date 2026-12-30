const { getCollection, getNextSequence, stripId } = require('../config/database');

async function enrichAppointments(items) {
  if (!items.length) return [];
  const [patientsCol, doctorsCol, deptsCol] = await Promise.all([
    getCollection('patients'),
    getCollection('doctors'),
    getCollection('departments'),
  ]);
  const [patients, doctors, depts] = await Promise.all([
    patientsCol.find({}).toArray(),
    doctorsCol.find({}).toArray(),
    deptsCol.find({}).toArray(),
  ]);
  const pMap = new Map(patients.map((p) => [p.id, p]));
  const dMap = new Map(doctors.map((d) => [d.id, d]));
  const deptMap = new Map(depts.map((d) => [d.id, d.name]));

  return items.map((a) => {
    const clean = stripId(a);
    const p = pMap.get(clean.patient_id);
    const d = dMap.get(clean.doctor_id);
    return {
      ...clean,
      patient_name: p ? `${p.first_name} ${p.last_name}` : null,
      patient_code: p?.patient_code || null,
      doctor_name: d ? `${d.first_name} ${d.last_name}` : null,
      specialization: d?.specialization || null,
      department_name: clean.department_id ? deptMap.get(clean.department_id) || null : null,
    };
  });
}

async function findAll({ date = '', status = '', doctorId = '', patientId = '' } = {}) {
  const col = await getCollection('appointments');
  const filter = {};
  if (date) filter.appointment_date = date;
  if (status) filter.status = status;
  if (doctorId) filter.doctor_id = Number(doctorId);
  if (patientId) filter.patient_id = Number(patientId);

  const docs = await col
    .find(filter)
    .sort({ appointment_date: -1, appointment_time: 1 })
    .toArray();
  return enrichAppointments(docs);
}

async function findById(id) {
  const col = await getCollection('appointments');
  const doc = await col.findOne({ id: Number(id) });
  if (!doc) return null;
  const [enriched] = await enrichAppointments([doc]);
  return enriched;
}

async function findConflict(doctorId, date, time, excludeId = null) {
  const col = await getCollection('appointments');
  const normalizedTime = String(time).length === 5 ? `${time}:00` : String(time);
  const filter = {
    doctor_id: Number(doctorId),
    appointment_date: date,
    appointment_time: normalizedTime,
    status: { $nin: ['Cancelled', 'No Show'] },
  };
  if (excludeId) filter.id = { $ne: Number(excludeId) };
  const doc = await col.findOne(filter, { projection: { id: 1 } });
  return doc ? { id: doc.id } : null;
}

async function create(data, userId) {
  const col = await getCollection('appointments');
  const id = await getNextSequence('appointments');
  const year = new Date().getFullYear();
  const code = `APT-${year}-${Math.floor(1000 + Math.random() * 8999)}`;
  const normalizedTime =
    String(data.appointment_time).length === 5
      ? `${data.appointment_time}:00`
      : String(data.appointment_time);
  const now = new Date();

  await col.insertOne({
    id,
    appointment_code: code,
    patient_id: Number(data.patient_id),
    doctor_id: Number(data.doctor_id),
    department_id: data.department_id ? Number(data.department_id) : null,
    appointment_date: data.appointment_date,
    appointment_time: normalizedTime,
    status: data.status || 'Scheduled',
    reason: data.reason || null,
    notes: data.notes || null,
    created_by: userId ? Number(userId) : null,
    created_at: now,
    updated_at: now,
  });
  return findById(id);
}

async function update(id, data) {
  const allowed = [
    'doctor_id',
    'department_id',
    'appointment_date',
    'appointment_time',
    'status',
    'reason',
    'notes',
  ];
  const updates = {};
  for (const field of allowed) {
    if (Object.prototype.hasOwnProperty.call(data, field)) {
      let value = data[field] === '' ? null : data[field];
      if (field === 'appointment_time' && value && String(value).length === 5) {
        value = `${value}:00`;
      }
      if ((field === 'doctor_id' || field === 'department_id') && value !== null) {
        value = Number(value);
      }
      updates[field] = value;
    }
  }
  if (Object.keys(updates).length === 0) return findById(id);
  updates.updated_at = new Date();
  const col = await getCollection('appointments');
  await col.updateOne({ id: Number(id) }, { $set: updates });
  return findById(id);
}

async function remove(id) {
  const col = await getCollection('appointments');
  return col.deleteOne({ id: Number(id) });
}

module.exports = {
  findAll,
  findById,
  findConflict,
  create,
  update,
  remove,
};
