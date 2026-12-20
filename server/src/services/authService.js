const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const { ApiError } = require('../utils/apiResponse');
const { generateToken } = require('../utils/generateToken');
const env = require('../config/environment');

async function login({ username, password }, ipAddress) {
  const user = await userModel.findByUsernameOrEmail(username.trim());
  if (!user || !user.is_active) {
    throw new ApiError(401, 'Invalid username or password.');
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid username or password.');
  }

  await userModel.updateLastLogin(user.id);
  await userModel.logAudit({
    userId: user.id,
    action: 'USER_LOGIN',
    entityType: 'users',
    entityId: user.id,
    details: { username: user.username },
    ipAddress,
  });

  const token = generateToken({ id: user.id, role: user.role_name });

  return {
    token,
    sessionTimeoutMinutes: env.jwt.sessionTimeoutMinutes,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      role: user.role_name,
      role_id: user.role_id,
      department_id: user.department_id,
      department_name: user.department_name,
    },
  };
}

async function forgotPassword(email) {
  const user = await userModel.findByUsernameOrEmail(email.trim());
  if (!user) {
    return { message: 'If an account with that email exists, a reset token has been generated.' };
  }

  const resetToken = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await userModel.setResetToken(user.id, resetToken, expiresAt);

  return {
    message: 'Password reset token generated. It expires in 30 minutes.',
    ...(env.nodeEnv !== 'production' ? { resetToken } : {}),
  };
}

async function resetPassword(token, newPassword) {
  const user = await userModel.findByResetToken(token);
  if (!user) {
    throw new ApiError(400, 'Invalid or expired reset token.');
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await userModel.updatePassword(user.id, passwordHash);
  await userModel.logAudit({
    userId: user.id,
    action: 'PASSWORD_RESET',
    entityType: 'users',
    entityId: user.id,
  });
  return { message: 'Password has been reset successfully.' };
}

async function changePassword(userId, currentPassword, newPassword) {
  const userRecord = await userModel.findById(userId);
  if (!userRecord) {
    throw new ApiError(404, 'User not found.');
  }
  const fullUser = await userModel.findByUsernameOrEmail(userRecord.username);
  const isMatch = await bcrypt.compare(currentPassword, fullUser.password_hash);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await userModel.updatePassword(userId, passwordHash);
  await userModel.logAudit({
    userId,
    action: 'PASSWORD_CHANGE',
    entityType: 'users',
    entityId: userId,
  });
  return { message: 'Password updated successfully.' };
}

module.exports = {
  login,
  forgotPassword,
  resetPassword,
  changePassword,
};
