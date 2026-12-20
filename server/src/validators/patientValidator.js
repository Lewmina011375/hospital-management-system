const VALID_GENDERS = ['Male', 'Female', 'Other'];
const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const VALID_TYPES = ['Outpatient', 'Inpatient'];

function validateCreatePatient(body) {
  const errors = [];
  if (!body.first_name || !String(body.first_name).trim()) {
    errors.push({ field: 'first_name', message: 'First name is required.' });
  }
  if (!body.last_name || !String(body.last_name).trim()) {
    errors.push({ field: 'last_name', message: 'Last name is required.' });
  }
  if (!body.date_of_birth || !/^\d{4}-\d{2}-\d{2}$/.test(body.date_of_birth)) {
    errors.push({ field: 'date_of_birth', message: 'Date of birth is required (YYYY-MM-DD).' });
  }
  if (!VALID_GENDERS.includes(body.gender)) {
    errors.push({ field: 'gender', message: `Gender must be one of: ${VALID_GENDERS.join(', ')}.` });
  }
  if (body.blood_group && !VALID_BLOOD_GROUPS.includes(body.blood_group)) {
    errors.push({ field: 'blood_group', message: `Invalid blood group.` });
  }
  if (!body.phone || !String(body.phone).trim()) {
    errors.push({ field: 'phone', message: 'Phone number is required.' });
  }
  if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    errors.push({ field: 'email', message: 'Invalid email format.' });
  }
  if (body.patient_type && !VALID_TYPES.includes(body.patient_type)) {
    errors.push({ field: 'patient_type', message: `Patient type must be Outpatient or Inpatient.` });
  }
  return errors;
}

function validateUpdatePatient(body) {
  const errors = [];
  if (body.date_of_birth && !/^\d{4}-\d{2}-\d{2}$/.test(body.date_of_birth)) {
    errors.push({ field: 'date_of_birth', message: 'Date of birth must be YYYY-MM-DD.' });
  }
  if (body.gender && !VALID_GENDERS.includes(body.gender)) {
    errors.push({ field: 'gender', message: `Gender must be one of: ${VALID_GENDERS.join(', ')}.` });
  }
  if (body.blood_group && !VALID_BLOOD_GROUPS.includes(body.blood_group)) {
    errors.push({ field: 'blood_group', message: 'Invalid blood group.' });
  }
  if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    errors.push({ field: 'email', message: 'Invalid email format.' });
  }
  if (body.patient_type && !VALID_TYPES.includes(body.patient_type)) {
    errors.push({ field: 'patient_type', message: 'Patient type must be Outpatient or Inpatient.' });
  }
  return errors;
}

module.exports = {
  validateCreatePatient,
  validateUpdatePatient,
};
