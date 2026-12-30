const {
  getCollection,
  getNextSequence,
  stripId,
  regexContains,
  todayISO,
} = require('../config/database');

async function findAll({ search = '', departmentId = '', status = '' } = {}) {
  const [empCol, deptsCol] = await Promise.all([
    getCollection('employees'),
    getCollection('departments'),
  ]);
  const filter = {};
  if (search) {
    const rx = regexContains(search);
    filter.$or = [
      { first_name: rx },
      { last_name: rx },
      { employee_code: rx },
      { role_title: rx },
    ];
  }
  if (departmentId) filter.department_id = Number(departmentId);
  if (status) filter.status = status;

  const [emps, depts] = await Promise.all([
    empCol.find(filter).sort({ first_name: 1 }).toArray(),
    deptsCol.find({}).toArray(),
  ]);
  const deptMap = new Map(depts.map((d) => [d.id, d.name]));

  return emps.map((e) => {
    const clean = stripId(e);
    return {
      ...clean,
      department_name: clean.department_id ? deptMap.get(clean.department_id) || null : null,
    };
  });
}

async function findById(id) {
  const [empCol, deptsCol] = await Promise.all([
    getCollection('employees'),
    getCollection('departments'),
  ]);
  const doc = await empCol.findOne({ id: Number(id) });
  if (!doc) return null;
  const clean = stripId(doc);
  const dept = clean.department_id ? await deptsCol.findOne({ id: clean.department_id }) : null;
  return { ...clean, department_name: dept?.name || null };
}

async function create(data) {
  const empCol = await getCollection('employees');
  const id = await getNextSequence('employees');
  const code = data.employee_code || `EMP-${Math.floor(1000 + Math.random() * 8999)}`;
  const now = new Date();

  await empCol.insertOne({
    id,
    employee_code: code,
    user_id: data.user_id ? Number(data.user_id) : null,
    first_name: data.first_name.trim(),
    last_name: data.last_name.trim(),
    role_title: data.role_title.trim(),
    department_id: data.department_id ? Number(data.department_id) : null,
    phone: data.phone.trim(),
    email: data.email.trim(),
    hire_date: data.hire_date || todayISO(),
    salary: Number(data.salary || 0),
    shift: data.shift || 'Morning',
    status: data.status || 'Active',
    address: data.address || null,
    created_at: now,
    updated_at: now,
  });
  return findById(id);
}

async function getAttendance({ date = '', employeeId = '' } = {}) {
  const [attCol, empCol, deptsCol] = await Promise.all([
    getCollection('attendance'),
    getCollection('employees'),
    getCollection('departments'),
  ]);
  const filter = {};
  if (date) filter.attendance_date = date;
  if (employeeId) filter.employee_id = Number(employeeId);

  const [records, emps, depts] = await Promise.all([
    attCol.find(filter).sort({ attendance_date: -1 }).toArray(),
    empCol.find({}).toArray(),
    deptsCol.find({}).toArray(),
  ]);
  const eMap = new Map(emps.map((e) => [e.id, e]));
  const dMap = new Map(depts.map((d) => [d.id, d.name]));

  return records
    .map((a) => {
      const clean = stripId(a);
      const emp = eMap.get(clean.employee_id);
      return {
        ...clean,
        employee_name: emp ? `${emp.first_name} ${emp.last_name}` : null,
        employee_code: emp?.employee_code || null,
        role_title: emp?.role_title || null,
        department_name: emp?.department_id ? dMap.get(emp.department_id) || null : null,
      };
    })
    .sort((a, b) => {
      if (a.attendance_date !== b.attendance_date) {
        return String(b.attendance_date).localeCompare(String(a.attendance_date));
      }
      return String(a.employee_name || '').localeCompare(String(b.employee_name || ''));
    });
}

async function markAttendance(data, userId) {
  const attCol = await getCollection('attendance');
  const empId = Number(data.employee_id);
  const attDate = data.attendance_date || todayISO();
  const existing = await attCol.findOne({ employee_id: empId, attendance_date: attDate });

  if (existing) {
    await attCol.updateOne(
      { id: existing.id },
      {
        $set: {
          check_in: data.check_in || null,
          check_out: data.check_out || null,
          status: data.status || 'Present',
          notes: data.notes || null,
          recorded_by: userId ? Number(userId) : null,
        },
      }
    );
  } else {
    const id = await getNextSequence('attendance');
    await attCol.insertOne({
      id,
      employee_id: empId,
      attendance_date: attDate,
      check_in: data.check_in || null,
      check_out: data.check_out || null,
      status: data.status || 'Present',
      notes: data.notes || null,
      recorded_by: userId ? Number(userId) : null,
      created_at: new Date(),
    });
  }

  return getAttendance({ date: attDate, employeeId: empId });
}

async function getLeaves() {
  const [lvCol, empCol, usersCol] = await Promise.all([
    getCollection('leave_records'),
    getCollection('employees'),
    getCollection('users'),
  ]);
  const [leaves, emps, users] = await Promise.all([
    lvCol.find({}).sort({ created_at: -1 }).toArray(),
    empCol.find({}).toArray(),
    usersCol.find({}, { projection: { id: 1, full_name: 1 } }).toArray(),
  ]);
  const eMap = new Map(emps.map((e) => [e.id, e]));
  const uMap = new Map(users.map((u) => [u.id, u.full_name]));

  return leaves.map((l) => {
    const clean = stripId(l);
    const emp = eMap.get(clean.employee_id);
    return {
      ...clean,
      employee_name: emp ? `${emp.first_name} ${emp.last_name}` : null,
      employee_code: emp?.employee_code || null,
      role_title: emp?.role_title || null,
      approved_by_name: clean.approved_by ? uMap.get(clean.approved_by) || null : null,
    };
  });
}

async function createLeave(data) {
  const lvCol = await getCollection('leave_records');
  const id = await getNextSequence('leave_records');
  const doc = {
    id,
    employee_id: Number(data.employee_id),
    leave_type: data.leave_type,
    start_date: data.start_date,
    end_date: data.end_date,
    reason: data.reason,
    status: 'Pending',
    approved_by: null,
    created_at: new Date(),
  };
  await lvCol.insertOne(doc);
  return doc;
}

async function updateLeaveStatus(id, status, userId) {
  const lvCol = await getCollection('leave_records');
  await lvCol.updateOne(
    { id: Number(id) },
    { $set: { status, approved_by: userId ? Number(userId) : null } }
  );
  const doc = await lvCol.findOne({ id: Number(id) });
  return stripId(doc);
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
