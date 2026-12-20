const express = require('express');
const patientController = require('../controllers/patientController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const validateMiddleware = require('../middleware/validateMiddleware');
const { validateCreatePatient, validateUpdatePatient } = require('../validators/patientValidator');

const router = express.Router();

router.use(authMiddleware);

router.get('/', patientController.getPatients);
router.get('/:id', patientController.getPatientById);
router.post(
  '/',
  roleMiddleware('Administrator', 'Receptionist', 'Nurse', 'Doctor'),
  validateMiddleware(validateCreatePatient),
  patientController.createPatient
);
router.put(
  '/:id',
  roleMiddleware('Administrator', 'Receptionist', 'Nurse', 'Doctor'),
  validateMiddleware(validateUpdatePatient),
  patientController.updatePatient
);
router.delete('/:id', roleMiddleware('Administrator'), patientController.deletePatient);
router.post(
  '/:id/documents',
  roleMiddleware('Administrator', 'Receptionist', 'Nurse', 'Doctor', 'Laboratory Staff'),
  patientController.addDocument
);

module.exports = router;
