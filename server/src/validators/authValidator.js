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
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
};
