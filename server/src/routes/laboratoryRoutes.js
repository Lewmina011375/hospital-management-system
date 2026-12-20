const express = require('express');
const laboratoryController = require('../controllers/laboratoryController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', laboratoryController.getLabTests);
router.get('/:id', laboratoryController.getLabTestById);
router.post('/', roleMiddleware('Administrator', 'Doctor', 'Nurse', 'Laboratory Staff'), laboratoryController.createLabTest);
router.patch('/:id/collect-sample', roleMiddleware('Administrator', 'Laboratory Staff', 'Nurse'), laboratoryController.collectSample);
router.put('/:id/result', roleMiddleware('Administrator', 'Laboratory Staff', 'Doctor'), laboratoryController.updateResult);

module.exports = router;
