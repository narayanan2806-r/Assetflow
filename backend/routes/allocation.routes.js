const express = require('express');
const router = express.Router();
const allocationController = require('../controllers/allocation.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);
router.get('/', allocationController.getAllocations);
router.post('/', allocationController.createAllocation);
router.put('/:id/return', allocationController.returnAllocation);

module.exports = router;
