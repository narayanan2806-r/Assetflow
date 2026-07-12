const express = require('express');
const router = express.Router();
const timelineController = require('../controllers/timeline.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);
router.get('/:assetId', timelineController.getAssetTimeline);
router.post('/:assetId', timelineController.addTimelineEvent);

module.exports = router;
