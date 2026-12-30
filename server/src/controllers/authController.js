const authService = require('../services/authService');
const userModel = require('../models/userModel');
const { successResponse } = require('../utils/apiResponse');

async function login(req, res) {
  const result = await authService.login(req.body, req.ip);
  return successResponse(res, { message: 'Login successful', data: result });
}

async function register(req, res) {
  const result = await authService.register(req.body, req.ip);
  return successResponse(res, {
    statusCode: 201,
    message: 'Account created successfully',
    data: result,
  });
}

async function logout(req, res) {
  await userModel.logAudit({
    userId: req.user?.id,
    action: 'USER_LOGOUT',
    entityType: 'users',
    entityId: req.user?.id,
    ipAddress: req.ip,
  });
  return successResponse(res, { message: 'Logged out successfully' });
}

async function getMe(req, res) {
  const user = await userModel.findById(req.user.id);
  return successResponse(res, { data: user });
}

async function forgotPassword(req, res) {
  const result = await authService.forgotPassword(req.body.email);
  return successResponse(res, { message: result.message, data: result });
}

async function resetPassword(req, res) {
  const result = await authService.resetPassword(req.body.token, req.body.newPassword);
  return successResponse(res, { message: result.message });
}

async function changePassword(req, res) {
  const result = await authService.changePassword(
    req.user.id,
    req.body.currentPassword,
    req.body.newPassword
  );
  return successResponse(res, { message: result.message });
}

async function getRoles(req, res) {
  const roles = await userModel.getRoles();
  return successResponse(res, { data: roles });
}

async function getAuditLogs(req, res) {
  const logs = await userModel.getAuditLogs(req.query.limit || 50);
  return successResponse(res, { data: logs });
}

module.exports = {
  login,
  register,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
  getRoles,
  getAuditLogs,
};
