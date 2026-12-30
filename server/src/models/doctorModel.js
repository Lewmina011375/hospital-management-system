const {
  getCollection,
  getNextSequence,
  stripId,
  stripIds,
  regexContains,
} = require('../config/database');

const DAY_ORDER = {
  Monday: 1,
  Tuesday: 2,
  Wednesday: 3,
  Thursday: 4,
  Friday: 5,
  Saturday: 6,
  Sunday: 7,
};

async function findAll({ search = '', departmentId = '', status = '' } = {}) {
  const [doctorsCol, deptsCol] = await Promise.all([
    getCollection('doctors'),
    getCollection('departments'),
  ]);

  const filter = {};
  if (search) {
    const rx = regexContains(search);
    filter.$or = [
      { first_name: rx },
      { last_name: rx },
      { specialization: rx },
      { doctor_code: rx },
    ];
  }
  if (departmentId) filter.department_id = Number(departmentId);
  if (status) filter.status = status;

  const [doctors, depts] = await Promise.all([
    doctorsCol.find(filter).sort({ first_name: 1, last_name: 1 }).toArray(),
    deptsCol.find({}).toArray(),
  ]);
  const deptMap = new Map(depts.map((d) => [d.id, d.name]));

  return doctors.map((d) => {
    const clean = stripId(d);
    return {
      ...clean,
      department_name: clean.department_id ? deptMap.get(clean.department_id) || null : null,
    };
  });
}

async function getSchedules(doctorId) {
  const col = await getCollection('doctor_schedules');
  const docs = await col.find({ doctor_id: Number(doctorId) }).toArray();
  return stripIds(docs).sort((a, b) => {
    const diff = (DAY_ORDER[a.day_of_week] || 99) - (DAY_ORDER[b.day_of_week] || 99);
    if (diff !== 0) return diff;
    return String(a.start_time).localeCompare(String(b.start_time));
  });
}

async function findById(id) {
  const [doctorsCol, deptsCol] = await Promise.all([
    getCollection('doctors'),
    getCollection('departments'),
  ]);
  const doc = await doctorsCol.findOne({ id: Number(id) });
  if (!doc) return null;
  const clean = stripId(doc);
  const [dept, schedules] = await Promise.all([
    clean.department_id ? deptsCol.findOne({ id: clean.department_id }) : null,
    getSchedules(clean.id),
  ]);
  return {
    ...clean,
    department_name: dept?.name || null,
    schedules,
  };
}

async function create(data) {
  const doctorsCol = await getCollection('doctors');
  const id = await getNextSequence('doctors');
  const code = data.doctor_code || `DOC-${Math.floor(1000 + Math.random() * 8999)}`;
  const now = new Date();

  await doctorsCol.insertOne({
    id,
    doctor_code: code,
    user_id: data.user_id ? Number(data.user_id) : null,
    first_name: data.first_name.trim(),
    last_name: data.last_name.trim(),
    specialization: data.specialization.trim(),
    qualification: data.qualification || null,
    license_number: data.license_number.trim(),
    department_id: data.department_id ? Number(data.department_id) : null,
    phone: data.phone.trim(),
    email: data.email.trim(),
    consultation_fee: Number(data.consultation_fee || 0),
    years_experience: Number(data.years_experience || 0),
    status: data.status || 'Active',
    created_at: now,
    updated_at: now,
  });
  return findById(id);
}

async function update(id, data) {
  const allowed = [
    'first_name', 'last_name', 'specialization', 'qualification',
    'license_number', 'department_id', 'phone', 'email',
    'consultation_fee', 'years_experience', 'status',
  ];
  const updates = {};
  for (const field of allowed) {
    if (Object.prototype.hasOwnProperty.call(data, field)) {
      let val = data[field] === '' ? null : data[field];
      if (field === 'department_id' && val !== null) val = Number(val);
      if ((field === 'consultation_fee' || field === 'years_experience') && val !== null) {
        val = Number(val);
      }
      updates[field] = val;
    }
  }
  if (Object.keys(updates).length === 0) return findById(id);
  updates.updated_at = new Date();
  const doctorsCol = await getCollection('doctors');
  await doctorsCol.updateOne({ id: Number(id) }, { $set: updates });
  return findById(id);
}

async function addSchedule(doctorId, data) {
  const col = await getCollection('doctor_schedules');
  const id = await getNextSequence('doctor_schedules');
  const schedule = {
    id,
    doctor_id: Number(doctorId),
    day_of_week: data.day_of_week,
    start_time: data.start_time,
    end_time: data.end_time,
    max_patients: Number(data.max_patients || 20),
    room_number: data.room_number || null,
    is_available: data.is_available === false ? false : true,
  };
  await col.insertOne(schedule);
  return schedule;
}

async function deleteSchedule(scheduleId, doctorId) {
  const col = await getCollection('doctor_schedules');
  return col.deleteOne({ id: Number(scheduleId), doctor_id: Number(doctorId) });
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  getSchedules,
  addSchedule,
  deleteSchedule,
};
