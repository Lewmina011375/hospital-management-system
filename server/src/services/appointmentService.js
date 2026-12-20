const appointmentModel = require('../models/appointmentModel');
const doctorModel = require('../models/doctorModel');
const userModel = require('../models/userModel');
const { ApiError } = require('../utils/apiResponse');

async function listAppointments(filters) {
  return appointmentModel.findAll(filters);
}

async function getAppointmentById(id) {
  const appointment = await appointmentModel.findById(id);
  if (!appointment) {
    throw new ApiError(404, 'Appointment not found.');
  }
  return appointment;
}

async function bookAppointment(data, userId, ipAddress) {
  const doctor = await doctorModel.findById(data.doctor_id);
  if (!doctor) {
    throw new ApiError(404, 'Selected doctor not found.');
  }

  const conflict = await appointmentModel.findConflict(
    data.doctor_id,
    data.appointment_date,
    data.appointment_time
  );
  if (conflict) {
    throw new ApiError(409, 'This doctor already has an appointment booked at the selected date and time.');
  }

  const created = await appointmentModel.create(
    { ...data, department_id: data.department_id || doctor.department_id },
    userId
  );

  await userModel.logAudit({
    userId,
    action: 'BOOK_APPOINTMENT',
    entityType: 'appointments',
    entityId: created.id,
    details: { appointment_code: created.appointment_code },
    ipAddress,
  });
  return created;
}

async function updateAppointment(id, data, userId, ipAddress) {
  const existing = await appointmentModel.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Appointment not found.');
  }

  const nextDoctor = data.doctor_id || existing.doctor_id;
  const nextDate = data.appointment_date || existing.appointment_date;
  const nextTime = data.appointment_time || existing.appointment_time;

  if (data.status !== 'Cancelled' && (data.doctor_id || data.appointment_date || data.appointment_time)) {
    const conflict = await appointmentModel.findConflict(nextDoctor, nextDate, nextTime, id);
    if (conflict) {
      throw new ApiError(409, 'The selected time slot conflicts with another appointment for this doctor.');
    }
  }

  const updated = await appointmentModel.update(id, data);
  await userModel.logAudit({
    userId,
    action: 'UPDATE_APPOINTMENT',
    entityType: 'appointments',
    entityId: id,
    details: { status: updated.status },
    ipAddress,
  });
  return updated;
}

async function cancelAppointment(id, userId, ipAddress) {
  return updateAppointment(id, { status: 'Cancelled' }, userId, ipAddress);
}

module.exports = {
  listAppointments,
  getAppointmentById,
  bookAppointment,
  updateAppointment,
  cancelAppointment,
};
