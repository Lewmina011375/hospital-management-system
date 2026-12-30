const SELF_REGISTER_ROLES = [
  'Doctor',
  'Nurse',
  'Receptionist',
  'Laboratory Staff',
  'Pharmacist',
  'Accountant',
];

function validateLogin(body) {
  const errors = [];
  if (!body.username || typeof body.username !== 'string' || !body.username.trim()) {
    errors.push({ field: 'username', message: 'Username or email is required.' });
  }
  if (!body.password || typeof body.password !== 'string' || !body.password.trim()) {
    errors.push({ field: 'password', message: 'Password is required.' });
  }
  return errors;
}

function validateRegister(body) {
  const errors = [];
  if (!body.full_name || typeof body.full_name !== 'string' || body.full_name.trim().length < 2) {
    errors.push({ field: 'full_name', message: 'Full name is required (at least 2 characters).' });
  }
  if (!body.username || typeof body.username !== 'string' || !/^[a-zA-Z0-9._-]{3,40}$/.test(body.username.trim())) {
    errors.push({
      field: 'username',
      message: 'Username must be 3–40 characters (letters, numbers, dots, underscores, or hyphens).',
    });
  }
  if (!body.email || typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    errors.push({ field: 'email', message: 'A valid email address is required.' });
  }
  if (!body.password || typeof body.password !== 'string' || body.password.length < 8) {
    errors.push({ field: 'password', message: 'Password must be at least 8 characters.' });
  }
  if (body.role && !SELF_REGISTER_ROLES.includes(body.role)) {
    errors.push({
      field: 'role',
      message: `Selected role is not allowed for self-registration. Choose one of: ${SELF_REGISTER_ROLES.join(', ')}.`,
    });
  }
  return errors;
}

function validateForgotPassword(body) {
  const errors = [];
  if (!body.email || typeof body.email !== 'string' || !body.email.includes('@')) {
    errors.push({ field: 'email', message: 'A valid email address is required.' });
  }
  return errors;
}

function validateResetPassword(body) {
  const errors = [];
  if (!body.token || typeof body.token !== 'string' || !body.token.trim()) {
    errors.push({ field: 'token', message: 'Reset token is required.' });
  }
  if (!body.newPassword || typeof body.newPassword !== 'string' || body.newPassword.length < 8) {
    errors.push({ field: 'newPassword', message: 'New password must be at least 8 characters.' });
  }
  return errors;
}

function validateChangePassword(body) {
  const errors = [];
  if (!body.currentPassword || typeof body.currentPassword !== 'string') {
    errors.push({ field: 'currentPassword', message: 'Current password is required.' });
  }
  if (!body.newPassword || typeof body.newPassword !== 'string' || body.newPassword.length < 8) {
    errors.push({ field: 'newPassword', message: 'New password must be at least 8 characters.' });
  }
  return errors;
}

module.exports = {
  SELF_REGISTER_ROLES,
  validateLogin,
  validateRegister,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
};
