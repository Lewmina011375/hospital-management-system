const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const {
  validateLogin,
  validateRegister,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
} = require('../validators/authValidator');

const router = express.Router();

router.post('/login', validateMiddleware(validateLogin), authController.login);
router.post('/register', validateMiddleware(validateRegister), authController.register);
router.post('/forgot-password', validateMiddleware(validateForgotPassword), authController.forgotPassword);
router.post('/reset-password', validateMiddleware(validateResetPassword), authController.resetPassword);

router.post('/logout', authMiddleware, authController.logout);
router.get('/me', authMiddleware, authController.getMe);
router.put('/change-password', authMiddleware, validateMiddleware(validateChangePassword), authController.changePassword);
router.get('/roles', authMiddleware, authController.getRoles);
router.get('/audit-logs', authMiddleware, roleMiddleware('Administrator'), authController.getAuditLogs);

module.exports = router;
