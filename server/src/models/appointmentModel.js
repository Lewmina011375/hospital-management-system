const { query, insert } = require('../config/database');

async function findAll({ date = '', status = '', doctorId = '', patientId = '' } = {}) {
  let sql = `
    SELECT a.*,
           CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
           p.patient_code,
           CONCAT(d.first_name, ' ', d.last_name) AS doctor_name,
           d.specialization,
           dep.name AS department_name
    FROM dbo.appointments a
    JOIN dbo.patients p ON p.id = a.patient_id
    JOIN dbo.doctors d ON d.id = a.doctor_id
    LEFT JOIN dbo.departments dep ON dep.id = a.department_id
    WHERE 1=1
  `;
  const params = [];

  if (date) {
    sql += ' AND a.appointment_date = ?';
    params.push(date);
  }
  if (status) {
    sql += ' AND a.status = ?';
    params.push(status);
  }
  if (doctorId) {
    sql += ' AND a.doctor_id = ?';
    params.push(Number(doctorId));
  }
  if (patientId) {
    sql += ' AND a.patient_id = ?';
    params.push(Number(patientId));
  }

  sql += ' ORDER BY a.appointment_date DESC, a.appointment_time ASC';
  return query(sql, params);
}

async function findById(id) {
  const rows = await query(
    `SELECT TOP (1) a.*,
            CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
            p.patient_code,
            CONCAT(d.first_name, ' ', d.last_name) AS doctor_name,
            d.specialization,
            dep.name AS department_name
     FROM dbo.appointments a
     JOIN dbo.patients p ON p.id = a.patient_id
     JOIN dbo.doctors d ON d.id = a.doctor_id
     LEFT JOIN dbo.departments dep ON dep.id = a.department_id
     WHERE a.id = ?`,
    [Number(id)]
  );
  return rows[0] || null;
}

async function findConflict(doctorId, date, time, excludeId = null) {
  let sql = `
    SELECT TOP (1) id FROM dbo.appointments
    WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ?
      AND status NOT IN ('Cancelled', 'No Show')
  `;
  const normalizedTime = String(time).length === 5 ? `${time}:00` : String(time);
  const params = [Number(doctorId), date, normalizedTime];
  if (excludeId) {
    sql += ' AND id <> ?';
    params.push(Number(excludeId));
  }
  const rows = await query(sql, params);
  return rows[0] || null;
}

async function create(data, userId) {
  const year = new Date().getFullYear();
  const code = `APT-${year}-${Math.floor(1000 + Math.random() * 8999)}`;
  const normalizedTime = data.appointment_time.length === 5 ? `${data.appointment_time}:00` : data.appointment_time;

  const id = await insert(
    `INSERT INTO dbo.appointments (
      appointment_code, patient_id, doctor_id, department_id,
      appointment_date, appointment_time, status, reason, notes, created_by
    )
    OUTPUT INSERTED.id
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      code,
      Number(data.patient_id),
      Number(data.doctor_id),
      data.department_id ? Number(data.department_id) : null,
      data.appointment_date,
      normalizedTime,
      data.status || 'Scheduled',
      data.reason || null,
      data.notes || null,
      userId ? Number(userId) : null,
    ]
  );
  return findById(id);
}

async function update(id, data) {
  const updates = [];
  const params = [];
  const allowed = ['doctor_id', 'department_id', 'appointment_date', 'appointment_time', 'status', 'reason', 'notes'];

  for (const field of allowed) {
    if (Object.prototype.hasOwnProperty.call(data, field)) {
      let value = data[field];
      if (field === 'appointment_time' && value && value.length === 5) {
        value = `${value}:00`;
      }
      updates.push(`${field} = ?`);
      params.push(value === '' ? null : value);
    }
  }

  if (updates.length === 0) return findById(id);
  updates.push('updated_at = SYSDATETIME()');
  params.push(Number(id));
  await query(`UPDATE dbo.appointments SET ${updates.join(', ')} WHERE id = ?`, params);
  return findById(id);
}

async function remove(id) {
  return query('DELETE FROM dbo.appointments WHERE id = ?', [Number(id)]);
}

module.exports = {
  findAll,
  findById,
  findConflict,
  create,
  update,
  remove,
};
