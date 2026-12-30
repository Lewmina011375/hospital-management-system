const {
  getCollection,
  getNextSequence,
  stripId,
  stripIds,
  regexContains,
} = require('../config/database');

async function generateCode() {
  const year = new Date().getFullYear();
  const patientsCol = await getCollection('patients');
  const count = await patientsCol.countDocuments({});
  const nextNum = String(count + 1).padStart(3, '0');
  return `PAT-${year}-${nextNum}-${Math.floor(10 + Math.random() * 89)}`;
}

async function findAll({ search = '', patientType = '', limit = 100 } = {}) {
  const patientsCol = await getCollection('patients');
  const filter = { is_active: true };

  if (search) {
    const rx = regexContains(search);
    filter.$or = [
      { first_name: rx },
      { last_name: rx },
      { patient_code: rx },
      { phone: rx },
      { email: rx },
    ];
  }
  if (patientType) {
    filter.patient_type = patientType;
  }

  const docs = await patientsCol
    .find(filter)
    .sort({ created_at: -1 })
    .limit(Number(limit))
    .toArray();
  return stripIds(docs);
}

async function findById(id) {
  const patientsCol = await getCollection('patients');
  const doc = await patientsCol.findOne({ id: Number(id) });
  return stripId(doc);
}

async function create(data, userId) {
  const patientsCol = await getCollection('patients');
  const id = await getNextSequence('patients');
  const patientCode = data.patient_code || (await generateCode());
  const now = new Date();

  await patientsCol.insertOne({
    id,
    patient_code: patientCode,
    first_name: data.first_name.trim(),
    last_name: data.last_name.trim(),
    date_of_birth: data.date_of_birth,
    gender: data.gender,
    blood_group: data.blood_group || null,
    phone: data.phone.trim(),
    email: data.email || null,
    address: data.address || null,
    city: data.city || null,
    emergency_contact_name: data.emergency_contact_name || null,
    emergency_contact_phone: data.emergency_contact_phone || null,
    allergies: data.allergies || null,
    chronic_conditions: data.chronic_conditions || null,
    patient_type: data.patient_type || 'Outpatient',
    registered_by: userId ? Number(userId) : null,
    is_active: true,
    created_at: now,
    updated_at: now,
  });
  return findById(id);
}

async function update(id, data) {
  const allowed = [
    'first_name', 'last_name', 'date_of_birth', 'gender', 'blood_group',
    'phone', 'email', 'address', 'city', 'emergency_contact_name',
    'emergency_contact_phone', 'allergies', 'chronic_conditions', 'patient_type',
  ];
  const updates = {};

  for (const field of allowed) {
    if (Object.prototype.hasOwnProperty.call(data, field)) {
      updates[field] = data[field] === '' ? null : data[field];
    }
  }
  if (Object.keys(updates).length === 0) return findById(id);

  updates.updated_at = new Date();
  const patientsCol = await getCollection('patients');
  await patientsCol.updateOne({ id: Number(id) }, { $set: updates });
  return findById(id);
}

async function softDelete(id) {
  const patientsCol = await getCollection('patients');
  return patientsCol.updateOne(
    { id: Number(id) },
    { $set: { is_active: false, updated_at: new Date() } }
  );
}

async function getDocuments(patientId) {
  const [docsCol, usersCol] = await Promise.all([
    getCollection('patient_documents'),
    getCollection('users'),
  ]);
  const [docs, users] = await Promise.all([
    docsCol.find({ patient_id: Number(patientId) }).sort({ created_at: -1 }).toArray(),
    usersCol.find({}, { projection: { id: 1, full_name: 1 } }).toArray(),
  ]);
  const userMap = new Map(users.map((u) => [u.id, u.full_name]));
  return docs.map((d) => {
    const clean = stripId(d);
    return {
      ...clean,
      uploaded_by_name: clean.uploaded_by ? userMap.get(clean.uploaded_by) || null : null,
    };
  });
}

async function addDocument(patientId, data, userId) {
  const docsCol = await getCollection('patient_documents');
  const id = await getNextSequence('patient_documents');
  const doc = {
    id,
    patient_id: Number(patientId),
    title: data.title,
    document_type: data.document_type || 'Other',
    file_name: data.file_name,
    file_url: data.file_url,
    notes: data.notes || null,
    uploaded_by: userId ? Number(userId) : null,
    created_at: new Date(),
  };
  await docsCol.insertOne(doc);
  return doc;
}

async function getAdmissions(patientId) {
  const [admCol, docsCol, deptsCol] = await Promise.all([
    getCollection('admissions'),
    getCollection('doctors'),
    getCollection('departments'),
  ]);
  const [admissions, doctors, depts] = await Promise.all([
    admCol.find({ patient_id: Number(patientId) }).sort({ admission_date: -1 }).toArray(),
    docsCol.find({}).toArray(),
    deptsCol.find({}).toArray(),
  ]);
  const docMap = new Map(doctors.map((d) => [d.id, `${d.first_name} ${d.last_name}`]));
  const deptMap = new Map(depts.map((d) => [d.id, d.name]));

  return admissions.map((a) => {
    const clean = stripId(a);
    return {
      ...clean,
      doctor_name: docMap.get(clean.doctor_id) || null,
      department_name: clean.department_id ? deptMap.get(clean.department_id) || null : null,
    };
  });
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  softDelete,
  getDocuments,
  addDocument,
  getAdmissions,
};
