const staffModel = require('../models/staffModel');
const { ApiError, successResponse } = require('../utils/apiResponse');

async function getStaff(req, res) {
  const staff = await staffModel.findAll({
    search: req.query.search || '',
    departmentId: req.query.department_id || '',
    status: req.query.status || '',
  });
  return successResponse(res, { data: staff, meta: { count: staff.length } });
}

async function createStaff(req, res) {
  const { first_name, last_name, role_title, phone, email } = req.body;
  if (!first_name || !last_name || !role_title || !phone || !email) {
    throw new ApiError(400, 'First name, last name, role title, phone, and email are required.');
  }
  const employee = await staffModel.create(req.body);
  return successResponse(res, {
    statusCode: 201,
    message: 'Employee registered successfully',
    data: employee,
  });
}

async function getAttendance(req, res) {
  const attendance = await staffModel.getAttendance({
    date: req.query.date || '',
    employeeId: req.query.employee_id || '',
  });
  return successResponse(res, { data: attendance });
}

async function markAttendance(req, res) {
  if (!req.body.employee_id) {
    throw new ApiError(400, 'Employee is required.');
  }
  const result = await staffModel.markAttendance(req.body, req.user.id);
  return successResponse(res, { message: 'Attendance recorded', data: result });
}

async function getLeaves(req, res) {
  const leaves = await staffModel.getLeaves();
  return successResponse(res, { data: leaves });
}

async function createLeave(req, res) {
  const { employee_id, leave_type, start_date, end_date, reason } = req.body;
  if (!employee_id || !leave_type || !start_date || !end_date || !reason) {
    throw new ApiError(400, 'All leave record fields are required.');
  }
  const leave = await staffModel.createLeave(req.body);
  return successResponse(res, {
    statusCode: 201,
    message: 'Leave request submitted',
    data: leave,
  });
}

async function updateLeaveStatus(req, res) {
  const { status } = req.body;
  if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
    throw new ApiError(400, 'Invalid leave status.');
  }
  const leave = await staffModel.updateLeaveStatus(req.params.id, status, req.user.id);
  if (!leave) throw new ApiError(404, 'Leave record not found.');
  return successResponse(res, { message: `Leave ${status.toLowerCase()}`, data: leave });
}

module.exports = {
  getStaff,
  createStaff,
  getAttendance,
  markAttendance,
  getLeaves,
  createLeave,
  updateLeaveStatus,
};
