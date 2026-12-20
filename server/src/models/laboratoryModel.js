const { query, insert } = require('../config/database');

async function findAll({ status = '', patientId = '', search = '' } = {}) {
  let sql = `
    SELECT lt.*,
           CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
           p.patient_code,
           CONCAT(d.first_name, ' ', d.last_name) AS doctor_name
    FROM dbo.laboratory_tests lt
    JOIN dbo.patients p ON p.id = lt.patient_id
    JOIN dbo.doctors d ON d.id = lt.doctor_id
    WHERE 1=1
  `;
  const params = [];

  if (status) {
    sql += ' AND lt.report_status = ?';
    params.push(status);
  }
  if (patientId) {
    sql += ' AND lt.patient_id = ?';
    params.push(Number(patientId));
  }
  if (search) {
    const like = `%${search}%`;
    sql += ' AND (lt.test_name LIKE ? OR lt.lab_code LIKE ? OR p.first_name LIKE ? OR p.last_name LIKE ?)';
    params.push(like, like, like, like);
  }

  sql += ' ORDER BY lt.created_at DESC';
  return query(sql, params);
}

async function findById(id) {
  const rows = await query(
    `SELECT TOP (1) lt.*,
            CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
            p.patient_code,
            CONCAT(d.first_name, ' ', d.last_name) AS doctor_name
     FROM dbo.laboratory_tests lt
     JOIN dbo.patients p ON p.id = lt.patient_id
     JOIN dbo.doctors d ON d.id = lt.doctor_id
     WHERE lt.id = ?`,
    [Number(id)]
  );
  return rows[0] || null;
}

async function create(data) {
  const year = new Date().getFullYear();
  const code = `LAB-${year}-${Math.floor(1000 + Math.random() * 8999)}`;
  const id = await insert(
    `INSERT INTO dbo.laboratory_tests (
      lab_code, patient_id, doctor_id, test_name, category, sample_type,
      normal_range, fee, priority, report_status
    )
    OUTPUT INSERTED.id
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Requested')`,
    [
      code,
      Number(data.patient_id),
      Number(data.doctor_id),
      data.test_name,
      data.category || 'General',
      data.sample_type || 'Blood',
      data.normal_range || null,
      Number(data.fee || 0),
      data.priority || 'Routine',
    ]
  );
  return findById(id);
}

async function collectSample(id, userId, sampleType) {
  await query(
    `UPDATE dbo.laboratory_tests
     SET sample_type = COALESCE(?, sample_type),
         sample_collected_at = SYSDATETIME(),
         sample_collected_by = ?,
         report_status = 'Sample Collected',
         updated_at = SYSDATETIME()
     WHERE id = ?`,
    [sampleType || null, userId ? Number(userId) : null, Number(id)]
  );
  return findById(id);
}

async function updateResult(id, data, userId) {
  const status = data.report_status || 'Completed';
  await query(
    `UPDATE dbo.laboratory_tests
     SET result_value = ?,
         normal_range = COALESCE(?, normal_range),
         result_notes = ?,
         report_status = ?,
         completed_at = CASE WHEN ? = 'Completed' THEN SYSDATETIME() ELSE completed_at END,
         verified_by = ?,
         updated_at = SYSDATETIME()
     WHERE id = ?`,
    [
      data.result_value,
      data.normal_range || null,
      data.result_notes || null,
      status,
      status,
      userId ? Number(userId) : null,
      Number(id),
    ]
  );
  return findById(id);
}

module.exports = {
  findAll,
  findById,
  create,
  collectSample,
  updateResult,
};
