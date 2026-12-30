const {
  getCollection,
  getNextSequence,
  stripId,
  regexContains,
} = require('../config/database');

async function enrichTests(items) {
  if (!items.length) return [];
  const [patientsCol, doctorsCol] = await Promise.all([
    getCollection('patients'),
    getCollection('doctors'),
  ]);
  const [patients, doctors] = await Promise.all([
    patientsCol.find({}).toArray(),
    doctorsCol.find({}).toArray(),
  ]);
  const pMap = new Map(patients.map((p) => [p.id, p]));
  const dMap = new Map(doctors.map((d) => [d.id, d]));

  return items.map((lt) => {
    const clean = stripId(lt);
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

async function findAll({ status = '', patientId = '', search = '' } = {}) {
  const col = await getCollection('laboratory_tests');
  const filter = {};
  if (status) filter.report_status = status;
  if (patientId) filter.patient_id = Number(patientId);

  const docs = await col.find(filter).sort({ created_at: -1 }).toArray();
  let enriched = await enrichTests(docs);
  if (search) {
    const rx = regexContains(search);
    enriched = enriched.filter(
      (t) =>
        rx.test(t.test_name || '') ||
        rx.test(t.lab_code || '') ||
        rx.test(t.patient_name || '')
    );
  }
  return enriched;
}

async function findById(id) {
  const col = await getCollection('laboratory_tests');
  const doc = await col.findOne({ id: Number(id) });
  if (!doc) return null;
  const [enriched] = await enrichTests([doc]);
  return enriched;
}

async function create(data) {
  const col = await getCollection('laboratory_tests');
  const id = await getNextSequence('laboratory_tests');
  const year = new Date().getFullYear();
  const code = `LAB-${year}-${Math.floor(1000 + Math.random() * 8999)}`;
  const now = new Date();

  await col.insertOne({
    id,
    lab_code: code,
    patient_id: Number(data.patient_id),
    doctor_id: Number(data.doctor_id),
    test_name: data.test_name,
    category: data.category || 'General',
    sample_type: data.sample_type || 'Blood',
    sample_collected_at: null,
    sample_collected_by: null,
    result_value: null,
    normal_range: data.normal_range || null,
    result_notes: null,
    report_status: 'Requested',
    fee: Number(data.fee || 0),
    priority: data.priority || 'Routine',
    completed_at: null,
    verified_by: null,
    created_at: now,
    updated_at: now,
  });
  return findById(id);
}

async function collectSample(id, userId, sampleType) {
  const col = await getCollection('laboratory_tests');
  const updates = {
    sample_collected_at: new Date(),
    sample_collected_by: userId ? Number(userId) : null,
    report_status: 'Sample Collected',
    updated_at: new Date(),
  };
  if (sampleType) updates.sample_type = sampleType;

  await col.updateOne({ id: Number(id) }, { $set: updates });
  return findById(id);
}

async function updateResult(id, data, userId) {
  const col = await getCollection('laboratory_tests');
  const status = data.report_status || 'Completed';
  const updates = {
    result_value: data.result_value,
    result_notes: data.result_notes || null,
    report_status: status,
    verified_by: userId ? Number(userId) : null,
    updated_at: new Date(),
  };
  if (data.normal_range) updates.normal_range = data.normal_range;
  if (status === 'Completed') updates.completed_at = new Date();

  await col.updateOne({ id: Number(id) }, { $set: updates });
  return findById(id);
}

module.exports = {
  findAll,
  findById,
  create,
  collectSample,
  updateResult,
};
