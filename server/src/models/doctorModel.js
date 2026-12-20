const { query, insert } = require('../config/database');

async function findAll({ search = '', departmentId = '', status = '' } = {}) {
  let sql = `
    SELECT d.*, dep.name AS department_name
    FROM dbo.doctors d
    LEFT JOIN dbo.departments dep ON dep.id = d.department_id
    WHERE 1=1
  `;
  const params = [];

  if (search) {
    const like = `%${search}%`;
    sql += ' AND (d.first_name LIKE ? OR d.last_name LIKE ? OR d.specialization LIKE ? OR d.doctor_code LIKE ?)';
    params.push(like, like, like, like);
  }
  if (departmentId) {
    sql += ' AND d.department_id = ?';
    params.push(Number(departmentId));
  }
  if (status) {
    sql += ' AND d.status = ?';
    params.push(status);
  }

  sql += ' ORDER BY d.first_name ASC, d.last_name ASC';
  return query(sql, params);
}

async function getSchedules(doctorId) {
  return query(
    `SELECT * FROM dbo.doctor_schedules
     WHERE doctor_id = ?
     ORDER BY CASE day_of_week
       WHEN 'Monday' THEN 1
       WHEN 'Tuesday' THEN 2
       WHEN 'Wednesday' THEN 3
       WHEN 'Thursday' THEN 4
       WHEN 'Friday' THEN 5
       WHEN 'Saturday' THEN 6
       WHEN 'Sunday' THEN 7
     END, start_time`,
    [Number(doctorId)]
  );
}

async function findById(id) {
  const rows = await query(
    `SELECT TOP (1) d.*, dep.name AS department_name
     FROM dbo.doctors d
     LEFT JOIN dbo.departments dep ON dep.id = d.department_id
     WHERE d.id = ?`,
    [Number(id)]
  );
  if (!rows[0]) return null;
  const schedules = await getSchedules(id);
  return { ...rows[0], schedules };
}

async function create(data) {
  const code = data.doctor_code || `DOC-${Math.floor(1000 + Math.random() * 8999)}`;
  const id = await insert(
    `INSERT INTO dbo.doctors (
      doctor_code, user_id, first_name, last_name, specialization, qualification,
      license_number, department_id, phone, email, consultation_fee, years_experience, status
    )
    OUTPUT INSERTED.id
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      code,
      data.user_id ? Number(data.user_id) : null,
      data.first_name.trim(),
      data.last_name.trim(),
      data.specialization.trim(),
      data.qualification || null,
      data.license_number.trim(),
      data.department_id ? Number(data.department_id) : null,
      data.phone.trim(),
      data.email.trim(),
      Number(data.consultation_fee || 0),
      Number(data.years_experience || 0),
      data.status || 'Active',
    ]
  );
  return findById(id);
}

async function update(id, data) {
  const fields = [
    'first_name', 'last_name', 'specialization', 'qualification',
    'license_number', 'department_id', 'phone', 'email',
    'consultation_fee', 'years_experience', 'status',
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
  await query(`UPDATE dbo.doctors SET ${updates.join(', ')} WHERE id = ?`, params);
  return findById(id);
}

async function addSchedule(doctorId, data) {
  const id = await insert(
    `INSERT INTO dbo.doctor_schedules (doctor_id, day_of_week, start_time, end_time, max_patients, room_number, is_available)
     OUTPUT INSERTED.id
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      Number(doctorId),
      data.day_of_week,
      data.start_time,
      data.end_time,
      Number(data.max_patients || 20),
      data.room_number || null,
      data.is_available === false ? 0 : 1,
    ]
  );
  const rows = await query('SELECT * FROM dbo.doctor_schedules WHERE id = ?', [id]);
  return rows[0];
}

async function deleteSchedule(scheduleId, doctorId) {
  return query('DELETE FROM dbo.doctor_schedules WHERE id = ? AND doctor_id = ?', [
    Number(scheduleId),
    Number(doctorId),
  ]);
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
