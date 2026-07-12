const express = require('express');
const router = express.Router();
const orgController = require('../controllers/organization.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);
router.get('/overview', orgController.getOverview);
router.get('/departments', orgController.getDepartmentTree);
router.get('/employees', orgController.getEmployees);

module.exports = router;
