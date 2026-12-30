const test = require('node:test');
const assert = require('node:assert/strict');

const { generateToken, verifyToken } = require('../../server/src/utils/generateToken');
const {
  validateLogin,
  validateRegister,
  validateForgotPassword,
  validateResetPassword,
} = require('../../server/src/validators/authValidator');
const { validateCreatePatient } = require('../../server/src/validators/patientValidator');
const { validateCreateAppointment } = require('../../server/src/validators/appointmentValidator');
const roleMiddleware = require('../../server/src/middleware/roleMiddleware');

test('JWT helper generates and verifies payload correctly', () => {
  const token = generateToken({ id: 42, role: 'Administrator' });
  assert.equal(typeof token, 'string');
  const decoded = verifyToken(token);
  assert.equal(decoded.id, 42);
  assert.equal(decoded.role, 'Administrator');
});

test('Auth validators reject invalid payloads and accept valid ones', () => {
  assert.ok(validateLogin({}).length >= 2);
  assert.equal(validateLogin({ username: 'admin', password: 'Password@123' }).length, 0);
  assert.ok(validateRegister({}).length >= 4);
  assert.ok(
    validateRegister({
      full_name: 'Bad Admin',
      username: 'badadmin',
      email: 'bad@hms.local',
      password: 'Password@123',
      role: 'Administrator',
    }).length > 0
  );
  assert.equal(
    validateRegister({
      full_name: 'Kasun Perera',
      username: 'kasun.perera',
      email: 'kasun@hms.local',
      password: 'Password@123',
      role: 'Receptionist',
    }).length,
    0
  );
  assert.ok(validateForgotPassword({ email: 'not-an-email' }).length > 0);
  assert.equal(validateForgotPassword({ email: 'admin@hms.local' }).length, 0);
  assert.ok(validateResetPassword({ token: 'abc', newPassword: 'short' }).length > 0);
  assert.equal(validateResetPassword({ token: 'abc', newPassword: 'StrongPassword1' }).length, 0);
});

test('Patient validator enforces required fields and format', () => {
  const missingErrors = validateCreatePatient({});
  assert.ok(missingErrors.length >= 5);

  const valid = validateCreatePatient({
    first_name: 'Jane',
    last_name: 'Doe',
    date_of_birth: '1992-05-12',
    gender: 'Female',
    blood_group: 'O+',
    phone: '+1-555-9999',
    email: 'jane.doe@mail.com',
    patient_type: 'Outpatient',
  });
  assert.equal(valid.length, 0);
});

test('Appointment validator checks date, time, and IDs', () => {
  assert.ok(validateCreateAppointment({}).length >= 4);
  const valid = validateCreateAppointment({
    patient_id: 1,
    doctor_id: 2,
    appointment_date: '2026-12-25',
    appointment_time: '10:30',
  });
  assert.equal(valid.length, 0);
});

test('Role middleware permits authorized roles and blocks unauthorized roles', () => {
  const guard = roleMiddleware('Administrator', 'Doctor');

  let allowedErr = 'not-called';
  guard({ user: { role: 'Doctor' } }, {}, (err) => {
    allowedErr = err;
  });
  assert.equal(allowedErr, undefined);

  let blockedErr = null;
  guard({ user: { role: 'Receptionist' } }, {}, (err) => {
    blockedErr = err;
  });
  assert.equal(blockedErr?.statusCode, 403);
});
