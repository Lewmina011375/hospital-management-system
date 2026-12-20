const { query, insert } = require('../config/database');

async function findAll({ search = '', departmentId = '', status = '' } = {}) {
  let sql = `
    SELECT e.*, d.name AS department_name
    FROM dbo.employees e
    LEFT JOIN dbo.departments d ON d.id = e.department_id
    WHERE 1=1
  `;
  const params = [];

  if (search) {
    const like = `%${search}%`;
    sql += ' AND (e.first_name LIKE ? OR e.last_name LIKE ? OR e.employee_code LIKE ? OR e.role_title LIKE ?)';
    params.push(like, like, like, like);
  }
  if (departmentId) {
    sql += ' AND e.department_id = ?';
    params.push(Number(departmentId));
  }
  if (status) {
    sql += ' AND e.status = ?';
    params.push(status);
  }

  sql += ' ORDER BY e.first_name ASC';
  return query(sql, params);
}

async function findById(id) {
  const rows = await query(
    `SELECT TOP (1) e.*, d.name AS department_name
     FROM dbo.employees e
     LEFT JOIN dbo.departments d ON d.id = e.department_id
     WHERE e.id = ?`,
    [Number(id)]
  );
  return rows[0] || null;
}

async function create(data) {
  const code = data.employee_code || `EMP-${Math.floor(1000 + Math.random() * 8999)}`;
  const id = await insert(
    `INSERT INTO dbo.employees (
      employee_code, first_name, last_name, role_title, department_id,
      phone, email, hire_date, salary, shift, status, address
    )
    OUTPUT INSERTED.id
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      code,
      data.first_name.trim(),
      data.last_name.trim(),
      data.role_title.trim(),
      data.department_id ? Number(data.department_id) : null,
      data.phone.trim(),
      data.email.trim(),
      data.hire_date || new Date().toISOString().slice(0, 10),
      Number(data.salary || 0),
      data.shift || 'Morning',
      data.status || 'Active',
      data.address || null,
    ]
  );
  return findById(id);
}

async function getAttendance({ date = '', employeeId = '' } = {}) {
  let sql = `
    SELECT a.*,
           CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
           e.employee_code,
           e.role_title,
           d.name AS department_name
    FROM dbo.attendance a
    JOIN dbo.employees e ON e.id = a.employee_id
    LEFT JOIN dbo.departments d ON d.id = e.department_id
    WHERE 1=1
  `;
  const params = [];
  if (date) {
    sql += ' AND a.attendance_date = ?';
    params.push(date);
  }
  if (employeeId) {
    sql += ' AND a.employee_id = ?';
    params.push(Number(employeeId));
  }
  sql += ' ORDER BY a.attendance_date DESC, e.first_name ASC';
  return query(sql, params);
}

async function markAttendance(data, userId) {
  const empId = Number(data.employee_id);
  const attDate = data.attendance_date || new Date().toISOString().slice(0, 10);
  const recBy = userId ? Number(userId) : null;

  await query(
    `IF EXISTS (SELECT 1 FROM dbo.attendance WHERE employee_id = ? AND attendance_date = ?)
       UPDATE dbo.attendance
       SET check_in = ?, check_out = ?, status = ?, notes = ?, recorded_by = ?
       WHERE employee_id = ? AND attendance_date = ?
     ELSE
       INSERT INTO dbo.attendance (employee_id, attendance_date, check_in, check_out, status, notes, recorded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      empId, attDate,
      data.check_in || null, data.check_out || null, data.status || 'Present', data.notes || null, recBy,
      empId, attDate,
      empId, attDate, data.check_in || null, data.check_out || null, data.status || 'Present', data.notes || null, recBy,
    ]
  );
  return getAttendance({ date: attDate, employeeId: empId });
}

async function getLeaves() {
  return query(
    `SELECT l.*,
            CONCAT(e.first_name, ' ', e.last_name) AS employee_name,
            e.employee_code,
            e.role_title,
            u.full_name AS approved_by_name
     FROM dbo.leave_records l
     JOIN dbo.employees e ON e.id = l.employee_id
     LEFT JOIN dbo.users u ON u.id = l.approved_by
     ORDER BY l.created_at DESC`
  );
}

async function createLeave(data) {
  const id = await insert(
    `INSERT INTO dbo.leave_records (employee_id, leave_type, start_date, end_date, reason, status)
     OUTPUT INSERTED.id
     VALUES (?, ?, ?, ?, ?, 'Pending')`,
    [Number(data.employee_id), data.leave_type, data.start_date, data.end_date, data.reason]
  );
  const rows = await query('SELECT * FROM dbo.leave_records WHERE id = ?', [id]);
  return rows[0];
}

async function updateLeaveStatus(id, status, userId) {
  await query(
    'UPDATE dbo.leave_records SET status = ?, approved_by = ? WHERE id = ?',
    [status, userId ? Number(userId) : null, Number(id)]
  );
  const rows = await query('SELECT * FROM dbo.leave_records WHERE id = ?', [Number(id)]);
  return rows[0] || null;
}

module.exports = {
  findAll,
  findById,
  create,
  getAttendance,
  markAttendance,
  getLeaves,
  createLeave,
  updateLeaveStatus,
};
