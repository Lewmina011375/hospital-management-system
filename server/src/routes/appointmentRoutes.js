const express = require('express');
const appointmentController = require('../controllers/appointmentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const { validateCreateAppointment, validateUpdateAppointment } = require('../validators/appointmentValidator');

const router = express.Router();

router.use(authMiddleware);

router.get('/', appointmentController.getAppointments);
router.get('/:id', appointmentController.getAppointmentById);
router.post(
  '/',
  roleMiddleware('Administrator', 'Receptionist', 'Doctor', 'Nurse'),
  validateMiddleware(validateCreateAppointment),
  appointmentController.createAppointment
);
router.put(
  '/:id',
  roleMiddleware('Administrator', 'Receptionist', 'Doctor', 'Nurse'),
  validateMiddleware(validateUpdateAppointment),
  appointmentController.updateAppointment
);
router.patch(
  '/:id/cancel',
  roleMiddleware('Administrator', 'Receptionist', 'Doctor', 'Nurse'),
  appointmentController.cancelAppointment
);

module.exports = router;
