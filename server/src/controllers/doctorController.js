const doctorModel = require('../models/doctorModel');
const departmentModel = require('../models/departmentModel');
const { ApiError, successResponse } = require('../utils/apiResponse');

async function getDoctors(req, res) {
  const doctors = await doctorModel.findAll({
    search: req.query.search || '',
    departmentId: req.query.department_id || '',
    status: req.query.status || '',
  });
  return successResponse(res, { data: doctors, meta: { count: doctors.length } });
}

async function getDoctorById(req, res) {
  const doctor = await doctorModel.findById(req.params.id);
  if (!doctor) throw new ApiError(404, 'Doctor not found.');
  return successResponse(res, { data: doctor });
}

async function createDoctor(req, res) {
  const { first_name, last_name, specialization, license_number, phone, email } = req.body;
  if (!first_name || !last_name || !specialization || !license_number || !phone || !email) {
    throw new ApiError(400, 'First name, last name, specialization, license number, phone, and email are required.');
  }
  const doctor = await doctorModel.create(req.body);
  return successResponse(res, {
    statusCode: 201,
    message: 'Doctor added successfully',
    data: doctor,
  });
}

async function updateDoctor(req, res) {
  const existing = await doctorModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Doctor not found.');
  const updated = await doctorModel.update(req.params.id, req.body);
  return successResponse(res, { message: 'Doctor updated successfully', data: updated });
}

async function addSchedule(req, res) {
  const { day_of_week, start_time, end_time } = req.body;
  if (!day_of_week || !start_time || !end_time) {
    throw new ApiError(400, 'Day of week, start time, and end time are required.');
  }
  const schedule = await doctorModel.addSchedule(req.params.id, req.body);
  return successResponse(res, {
    statusCode: 201,
    message: 'Schedule added successfully',
    data: schedule,
  });
}

async function deleteSchedule(req, res) {
  await doctorModel.deleteSchedule(req.params.scheduleId, req.params.id);
  return successResponse(res, { message: 'Schedule removed successfully' });
}

async function getDepartments(req, res) {
  const departments = await departmentModel.findAll();
  return successResponse(res, { data: departments });
}

module.exports = {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  addSchedule,
  deleteSchedule,
  getDepartments,
};
