const express = require('express');
const pharmacyController = require('../controllers/pharmacyController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/movements', pharmacyController.getStockMovements);
router.get('/', pharmacyController.getMedicines);
router.post('/', roleMiddleware('Administrator', 'Pharmacist'), pharmacyController.createMedicine);
router.put('/:id', roleMiddleware('Administrator', 'Pharmacist'), pharmacyController.updateMedicine);
router.post('/:id/stock', roleMiddleware('Administrator', 'Pharmacist'), pharmacyController.adjustStock);
router.post('/dispense', roleMiddleware('Administrator', 'Pharmacist'), pharmacyController.dispense);

module.exports = router;
