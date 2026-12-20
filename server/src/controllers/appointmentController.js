const appointmentService = require('../services/appointmentService');
const { successResponse } = require('../utils/apiResponse');

async function getAppointments(req, res) {
  const appointments = await appointmentService.listAppointments({
    date: req.query.date || '',
    status: req.query.status || '',
    doctorId: req.query.doctor_id || '',
    patientId: req.query.patient_id || '',
  });
  return successResponse(res, { data: appointments, meta: { count: appointments.length } });
}

async function getAppointmentById(req, res) {
  const appointment = await appointmentService.getAppointmentById(req.params.id);
  return successResponse(res, { data: appointment });
}

async function createAppointment(req, res) {
  const appointment = await appointmentService.bookAppointment(req.body, req.user.id, req.ip);
  return successResponse(res, {
    statusCode: 201,
    message: 'Appointment booked successfully',
    data: appointment,
  });
}

async function updateAppointment(req, res) {
  const appointment = await appointmentService.updateAppointment(
    req.params.id,
    req.body,
    req.user.id,
    req.ip
  );
  return successResponse(res, { message: 'Appointment updated successfully', data: appointment });
}

async function cancelAppointment(req, res) {
  const appointment = await appointmentService.cancelAppointment(
    req.params.id,
    req.user.id,
    req.ip
  );
  return successResponse(res, { message: 'Appointment cancelled', data: appointment });
}

module.exports = {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  cancelAppointment,
};
