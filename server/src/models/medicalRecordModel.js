const {
  getCollection,
  getNextSequence,
  stripId,
  stripIds,
  regexContains,
} = require('../config/database');

async function findAll({ patientId = '', doctorId = '', search = '' } = {}) {
  const [mrCol, rxCol, patientsCol, doctorsCol] = await Promise.all([
    getCollection('medical_records'),
    getCollection('prescriptions'),
    getCollection('patients'),
    getCollection('doctors'),
  ]);

  const [records, prescriptions, patients, doctors] = await Promise.all([
    mrCol.find({}).sort({ visit_date: -1 }).toArray(),
    rxCol.find({}).sort({ id: 1 }).toArray(),
    patientsCol.find({}).toArray(),
    doctorsCol.find({}).toArray(),
  ]);

  const pMap = new Map(patients.map((p) => [p.id, p]));
  const dMap = new Map(doctors.map((d) => [d.id, d]));
  const rxMap = new Map();
  for (const rx of prescriptions) {
    const cleanRx = stripId(rx);
    if (!rxMap.has(cleanRx.medical_record_id)) rxMap.set(cleanRx.medical_record_id, []);
    rxMap.get(cleanRx.medical_record_id).push(cleanRx);
  }

  let results = records.map((mr) => {
    const clean = stripId(mr);
    const p = pMap.get(clean.patient_id);
    const d = dMap.get(clean.doctor_id);
    return {
      ...clean,
      patient_name: p ? `${p.first_name} ${p.last_name}` : null,
      patient_code: p?.patient_code || null,
      doctor_name: d ? `${d.first_name} ${d.last_name}` : null,
      specialization: d?.specialization || null,
      prescriptions: rxMap.get(clean.id) || [],
    };
  });

  if (patientId) results = results.filter((r) => r.patient_id === Number(patientId));
  if (doctorId) results = results.filter((r) => r.doctor_id === Number(doctorId));
  if (search) {
    const rx = regexContains(search);
    results = results.filter(
      (r) =>
        rx.test(r.diagnosis || '') ||
        rx.test(r.chief_complaint || '') ||
        rx.test(r.record_code || '') ||
        rx.test(r.patient_name || '')
    );
  }

  return results;
}

async function findById(id) {
  const [mrCol, rxCol, patientsCol, doctorsCol] = await Promise.all([
    getCollection('medical_records'),
    getCollection('prescriptions'),
    getCollection('patients'),
    getCollection('doctors'),
  ]);
  const doc = await mrCol.findOne({ id: Number(id) });
  if (!doc) return null;
  const clean = stripId(doc);
  const [p, d, prescriptions] = await Promise.all([
    patientsCol.findOne({ id: clean.patient_id }),
    doctorsCol.findOne({ id: clean.doctor_id }),
    rxCol.find({ medical_record_id: clean.id }).sort({ id: 1 }).toArray(),
  ]);
  return {
    ...clean,
    patient_name: p ? `${p.first_name} ${p.last_name}` : null,
    patient_code: p?.patient_code || null,
    doctor_name: d ? `${d.first_name} ${d.last_name}` : null,
    prescriptions: stripIds(prescriptions),
  };
}

async function create(data) {
  const [mrCol, rxCol] = await Promise.all([
    getCollection('medical_records'),
    getCollection('prescriptions'),
  ]);
  const recordId = await getNextSequence('medical_records');
  const year = new Date().getFullYear();
  const code = `EMR-${year}-${Math.floor(1000 + Math.random() * 8999)}`;
  const now = new Date();

  await mrCol.insertOne({
    id: recordId,
    record_code: code,
    patient_id: Number(data.patient_id),
    doctor_id: Number(data.doctor_id),
    appointment_id: data.appointment_id ? Number(data.appointment_id) : null,
    visit_date: now,
    chief_complaint: data.chief_complaint,
    diagnosis: data.diagnosis,
    treatment_plan: data.treatment_plan || null,
    vitals_bp: data.vitals_bp || null,
    vitals_temp: data.vitals_temp || null,
    vitals_pulse: data.vitals_pulse || null,
    vitals_weight: data.vitals_weight || null,
    report_summary: data.report_summary || null,
    follow_up_date: data.follow_up_date || null,
    created_at: now,
    updated_at: now,
  });

  if (Array.isArray(data.prescriptions)) {
    for (const rx of data.prescriptions) {
      if (!rx.medicine_name) continue;
      const rxId = await getNextSequence('prescriptions');
      await rxCol.insertOne({
        id: rxId,
        medical_record_id: recordId,
        patient_id: Number(data.patient_id),
        doctor_id: Number(data.doctor_id),
        medicine_name: rx.medicine_name,
        dosage: rx.dosage || 'As directed',
        frequency: rx.frequency || 'Once daily',
        duration: rx.duration || '7 days',
        quantity: Number(rx.quantity || 1),
        instructions: rx.instructions || null,
        status: 'Pending',
        created_at: now,
      });
    }
  }

  return findById(recordId);
}

async function getPendingPrescriptions() {
  const [rxCol, patientsCol, doctorsCol] = await Promise.all([
    getCollection('prescriptions'),
    getCollection('patients'),
    getCollection('doctors'),
  ]);
  const [items, patients, doctors] = await Promise.all([
    rxCol.find({ status: 'Pending' }).sort({ created_at: -1 }).toArray(),
    patientsCol.find({}).toArray(),
    doctorsCol.find({}).toArray(),
  ]);
  const pMap = new Map(patients.map((p) => [p.id, p]));
  const dMap = new Map(doctors.map((d) => [d.id, d]));

  return items.map((pr) => {
    const clean = stripId(pr);
    const p = pMap.get(clean.patient_id);
    const d = dMap.get(clean.doctor_id);
    return {
      ...clean,
      patient_name: p ? `${p.first_name} ${p.last_name}` : null,
      patient_code: p?.patient_code || null,
      doctor_name: d ? `${d.first_name} ${d.last_name}` : null,
    };
  });
}

module.exports = {
  findAll,
  findById,
  create,
  getPendingPrescriptions,
};
