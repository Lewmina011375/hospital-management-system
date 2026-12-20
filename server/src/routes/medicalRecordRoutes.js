const express = require('express');
const medicalRecordController = require('../controllers/medicalRecordController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/prescriptions/pending', roleMiddleware('Administrator', 'Pharmacist', 'Doctor', 'Nurse'), medicalRecordController.getPendingPrescriptions);
router.get('/', roleMiddleware('Administrator', 'Doctor', 'Nurse', 'Pharmacist', 'Laboratory Staff'), medicalRecordController.getMedicalRecords);
router.get('/:id', roleMiddleware('Administrator', 'Doctor', 'Nurse', 'Pharmacist'), medicalRecordController.getMedicalRecordById);
router.post('/', roleMiddleware('Administrator', 'Doctor', 'Nurse'), medicalRecordController.createMedicalRecord);

module.exports = router;
