const express = require('express');
const billingController = require('../controllers/billingController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/payments', roleMiddleware('Administrator', 'Accountant', 'Receptionist'), billingController.getPayments);
router.get('/', roleMiddleware('Administrator', 'Accountant', 'Receptionist'), billingController.getBills);
router.get('/:id', roleMiddleware('Administrator', 'Accountant', 'Receptionist'), billingController.getBillById);
router.post('/', roleMiddleware('Administrator', 'Accountant', 'Receptionist'), billingController.createBill);
router.post('/:id/payments', roleMiddleware('Administrator', 'Accountant', 'Receptionist'), billingController.recordPayment);

module.exports = router;
