const { query, insert } = require('../config/database');

async function findAll({ patientId = '', doctorId = '', search = '' } = {}) {
  let sql = `
    SELECT mr.*,
           CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
           p.patient_code,
           CONCAT(d.first_name, ' ', d.last_name) AS doctor_name,
           d.specialization
    FROM dbo.medical_records mr
    JOIN dbo.patients p ON p.id = mr.patient_id
    JOIN dbo.doctors d ON d.id = mr.doctor_id
    WHERE 1=1
  `;
  const params = [];

  if (patientId) {
    sql += ' AND mr.patient_id = ?';
    params.push(Number(patientId));
  }
  if (doctorId) {
    sql += ' AND mr.doctor_id = ?';
    params.push(Number(doctorId));
  }
  if (search) {
    const like = `%${search}%`;
    sql += ' AND (mr.diagnosis LIKE ? OR mr.chief_complaint LIKE ? OR mr.record_code LIKE ? OR p.first_name LIKE ? OR p.last_name LIKE ?)';
    params.push(like, like, like, like, like);
  }

  sql += ' ORDER BY mr.visit_date DESC';
  const records = await query(sql, params);

  for (const record of records) {
    record.prescriptions = await query(
      'SELECT * FROM dbo.prescriptions WHERE medical_record_id = ? ORDER BY id ASC',
      [record.id]
    );
  }
  return records;
}

async function findById(id) {
  const rows = await query(
    `SELECT TOP (1) mr.*,
            CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
            p.patient_code,
            CONCAT(d.first_name, ' ', d.last_name) AS doctor_name
     FROM dbo.medical_records mr
     JOIN dbo.patients p ON p.id = mr.patient_id
     JOIN dbo.doctors d ON d.id = mr.doctor_id
     WHERE mr.id = ?`,
    [Number(id)]
  );
  if (!rows[0]) return null;
  const prescriptions = await query(
    'SELECT * FROM dbo.prescriptions WHERE medical_record_id = ? ORDER BY id ASC',
    [Number(id)]
  );
  return { ...rows[0], prescriptions };
}

async function create(data) {
  const year = new Date().getFullYear();
  const code = `EMR-${year}-${Math.floor(1000 + Math.random() * 8999)}`;

  const recordId = await insert(
    `INSERT INTO dbo.medical_records (
      record_code, patient_id, doctor_id, appointment_id, chief_complaint,
      diagnosis, treatment_plan, vitals_bp, vitals_temp, vitals_pulse,
      vitals_weight, report_summary, follow_up_date
    )
    OUTPUT INSERTED.id
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      code,
      Number(data.patient_id),
      Number(data.doctor_id),
      data.appointment_id ? Number(data.appointment_id) : null,
      data.chief_complaint,
      data.diagnosis,
      data.treatment_plan || null,
      data.vitals_bp || null,
      data.vitals_temp || null,
      data.vitals_pulse || null,
      data.vitals_weight || null,
      data.report_summary || null,
      data.follow_up_date || null,
    ]
  );

  if (Array.isArray(data.prescriptions)) {
    for (const rx of data.prescriptions) {
      if (!rx.medicine_name) continue;
      await query(
        `INSERT INTO dbo.prescriptions (
          medical_record_id, patient_id, doctor_id, medicine_name,
          dosage, frequency, duration, quantity, instructions
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          recordId,
          Number(data.patient_id),
          Number(data.doctor_id),
          rx.medicine_name,
          rx.dosage || 'As directed',
          rx.frequency || 'Once daily',
          rx.duration || '7 days',
          Number(rx.quantity || 1),
          rx.instructions || null,
        ]
      );
    }
  }

  return findById(recordId);
}

async function getPendingPrescriptions() {
  return query(
    `SELECT pr.*,
            CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
            p.patient_code,
            CONCAT(d.first_name, ' ', d.last_name) AS doctor_name
     FROM dbo.prescriptions pr
     JOIN dbo.patients p ON p.id = pr.patient_id
     JOIN dbo.doctors d ON d.id = pr.doctor_id
     WHERE pr.status = 'Pending'
     ORDER BY pr.created_at DESC`
  );
}

module.exports = {
  findAll,
  findById,
  create,
  getPendingPrescriptions,
};
