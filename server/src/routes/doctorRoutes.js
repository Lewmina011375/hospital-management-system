const express = require('express');
const doctorController = require('../controllers/doctorController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/departments', doctorController.getDepartments);
router.get('/', doctorController.getDoctors);
router.get('/:id', doctorController.getDoctorById);
router.post('/', roleMiddleware('Administrator'), doctorController.createDoctor);
router.put('/:id', roleMiddleware('Administrator', 'Doctor'), doctorController.updateDoctor);
router.post('/:id/schedules', roleMiddleware('Administrator', 'Doctor', 'Receptionist'), doctorController.addSchedule);
router.delete('/:id/schedules/:scheduleId', roleMiddleware('Administrator', 'Doctor'), doctorController.deleteSchedule);

module.exports = router;
