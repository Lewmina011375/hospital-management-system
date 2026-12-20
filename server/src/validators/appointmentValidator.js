const VALID_STATUSES = ['Scheduled', 'Checked In', 'Completed', 'Cancelled', 'No Show', 'Rescheduled'];

function validateCreateAppointment(body) {
  const errors = [];
  if (!body.patient_id || Number.isNaN(Number(body.patient_id))) {
    errors.push({ field: 'patient_id', message: 'A valid patient is required.' });
  }
  if (!body.doctor_id || Number.isNaN(Number(body.doctor_id))) {
    errors.push({ field: 'doctor_id', message: 'A valid doctor is required.' });
  }
  if (!body.appointment_date || !/^\d{4}-\d{2}-\d{2}$/.test(body.appointment_date)) {
    errors.push({ field: 'appointment_date', message: 'Appointment date is required (YYYY-MM-DD).' });
  }
  if (!body.appointment_time || !/^\d{2}:\d{2}(:\d{2})?$/.test(body.appointment_time)) {
    errors.push({ field: 'appointment_time', message: 'Appointment time is required (HH:MM).' });
  }
  return errors;
}

function validateUpdateAppointment(body) {
  const errors = [];
  if (body.appointment_date && !/^\d{4}-\d{2}-\d{2}$/.test(body.appointment_date)) {
    errors.push({ field: 'appointment_date', message: 'Appointment date must be YYYY-MM-DD.' });
  }
  if (body.appointment_time && !/^\d{2}:\d{2}(:\d{2})?$/.test(body.appointment_time)) {
    errors.push({ field: 'appointment_time', message: 'Appointment time must be HH:MM.' });
  }
  if (body.status && !VALID_STATUSES.includes(body.status)) {
    errors.push({ field: 'status', message: `Status must be one of: ${VALID_STATUSES.join(', ')}.` });
  }
  return errors;
}

module.exports = {
  validateCreateAppointment,
  validateUpdateAppointment,
};
