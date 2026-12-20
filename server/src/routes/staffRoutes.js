const express = require('express');
const staffController = require('../controllers/staffController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/attendance', staffController.getAttendance);
router.post('/attendance', roleMiddleware('Administrator', 'Receptionist'), staffController.markAttendance);
router.get('/leaves', staffController.getLeaves);
router.post('/leaves', staffController.createLeave);
router.patch('/leaves/:id', roleMiddleware('Administrator'), staffController.updateLeaveStatus);
router.get('/', roleMiddleware('Administrator', 'Accountant', 'Receptionist'), staffController.getStaff);
router.post('/', roleMiddleware('Administrator'), staffController.createStaff);

module.exports = router;
