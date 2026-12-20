const express = require('express');
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/dashboard', reportController.getDashboard);
router.get('/patients', roleMiddleware('Administrator', 'Doctor', 'Nurse', 'Receptionist'), reportController.getPatientReport);
router.get('/appointments', roleMiddleware('Administrator', 'Doctor', 'Receptionist'), reportController.getAppointmentReport);
router.get('/revenue', roleMiddleware('Administrator', 'Accountant'), reportController.getRevenueReport);
router.get('/pharmacy', roleMiddleware('Administrator', 'Pharmacist', 'Accountant'), reportController.getPharmacyReport);
router.get('/laboratory', roleMiddleware('Administrator', 'Laboratory Staff', 'Doctor'), reportController.getLaboratoryReport);
router.get('/staff', roleMiddleware('Administrator'), reportController.getStaffReport);

module.exports = router;
