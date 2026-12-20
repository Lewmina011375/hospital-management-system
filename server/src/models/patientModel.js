const { query, insert } = require('../config/database');

async function generateCode() {
  const year = new Date().getFullYear();
  const rows = await query('SELECT COUNT(*) AS count FROM dbo.patients');
  const nextNum = String((rows[0]?.count || 0) + 1).padStart(3, '0');
  return `PAT-${year}-${nextNum}-${Math.floor(10 + Math.random() * 89)}`;
}

async function findAll({ search = '', patientType = '', limit = 100 } = {}) {
  let sql = 'SELECT TOP (?) * FROM dbo.patients WHERE is_active = 1';
  const params = [Number(limit)];

  if (search) {
    const like = `%${search}%`;
    sql += ' AND (first_name LIKE ? OR last_name LIKE ? OR patient_code LIKE ? OR phone LIKE ? OR email LIKE ?)';
    params.push(like, like, like, like, like);
  }
  if (patientType) {
    sql += ' AND patient_type = ?';
    params.push(patientType);
  }

  sql += ' ORDER BY created_at DESC';
  return query(sql, params);
}

async function findById(id) {
  const rows = await query('SELECT TOP (1) * FROM dbo.patients WHERE id = ?', [Number(id)]);
  return rows[0] || null;
}

async function create(data, userId) {
  const patientCode = data.patient_code || (await generateCode());
  const id = await insert(
    `INSERT INTO dbo.patients (
      patient_code, first_name, last_name, date_of_birth, gender, blood_group,
      phone, email, address, city, emergency_contact_name, emergency_contact_phone,
      allergies, chronic_conditions, patient_type, registered_by
    )
    OUTPUT INSERTED.id
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      patientCode,
      data.first_name.trim(),
      data.last_name.trim(),
      data.date_of_birth,
      data.gender,
      data.blood_group || null,
      data.phone.trim(),
      data.email || null,
      data.address || null,
      data.city || null,
      data.emergency_contact_name || null,
      data.emergency_contact_phone || null,
      data.allergies || null,
      data.chronic_conditions || null,
      data.patient_type || 'Outpatient',
      userId ? Number(userId) : null,
    ]
  );
  return findById(id);
}

async function update(id, data) {
  const fields = [
    'first_name', 'last_name', 'date_of_birth', 'gender', 'blood_group',
    'phone', 'email', 'address', 'city', 'emergency_contact_name',
    'emergency_contact_phone', 'allergies', 'chronic_conditions', 'patient_type',
  ];
  const updates = [];
  const params = [];

  for (const field of fields) {
    if (Object.prototype.hasOwnProperty.call(data, field)) {
      updates.push(`${field} = ?`);
      params.push(data[field] === '' ? null : data[field]);
    }
  }

  if (updates.length === 0) return findById(id);

  updates.push('updated_at = SYSDATETIME()');
  params.push(Number(id));
  await query(`UPDATE dbo.patients SET ${updates.join(', ')} WHERE id = ?`, params);
  return findById(id);
}

async function softDelete(id) {
  return query('UPDATE dbo.patients SET is_active = 0, updated_at = SYSDATETIME() WHERE id = ?', [Number(id)]);
}

async function getDocuments(patientId) {
  return query(
    `SELECT pd.*, u.full_name AS uploaded_by_name
     FROM dbo.patient_documents pd
     LEFT JOIN dbo.users u ON u.id = pd.uploaded_by
     WHERE pd.patient_id = ?
     ORDER BY pd.created_at DESC`,
    [Number(patientId)]
  );
}

async function addDocument(patientId, data, userId) {
  const id = await insert(
    `INSERT INTO dbo.patient_documents (patient_id, title, document_type, file_name, file_url, notes, uploaded_by)
     OUTPUT INSERTED.id
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      Number(patientId),
      data.title,
      data.document_type || 'Other',
      data.file_name,
      data.file_url,
      data.notes || null,
      userId ? Number(userId) : null,
    ]
  );
  const rows = await query('SELECT * FROM dbo.patient_documents WHERE id = ?', [id]);
  return rows[0];
}

async function getAdmissions(patientId) {
  return query(
    `SELECT a.*, CONCAT(d.first_name, ' ', d.last_name) AS doctor_name, dep.name AS department_name
     FROM dbo.admissions a
     JOIN dbo.doctors d ON d.id = a.doctor_id
     LEFT JOIN dbo.departments dep ON dep.id = a.department_id
     WHERE a.patient_id = ?
     ORDER BY a.admission_date DESC`,
    [Number(patientId)]
  );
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
