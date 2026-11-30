const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { requirePermission } = require('../middlewares/aiGuardMiddleware');
const { getAutomations, getAutomationExecutions } = require('../controllers/automationController');

router.use(protect);
router.use(requirePermission('manage_automations'));

router.get('/', getAutomations);
router.get('/executions', getAutomationExecutions);

module.exports = router;
