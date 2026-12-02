const express = require('express');
const router = express.Router();
const { getActivityLogs } = require('../controllers/activityLogController');
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');

router.use(protect);
router.use(allowAccess({
    roles: ['Admin Team'],
    permissions: ['view_logs'],
}));
router.get('/', getActivityLogs);

module.exports = router;
