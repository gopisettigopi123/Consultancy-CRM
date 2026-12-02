const express = require('express');
const router = express.Router();
const { getActivityLogs } = require('../controllers/activityLogController');
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { validateQuery } = require('../middlewares/validationMiddleware');

router.use(protect);
router.use(allowAccess({
    roles: ['Admin Team'],
    permissions: ['view_logs'],
}));
router.get('/', validateQuery({ allowed: ['page', 'limit'] }), getActivityLogs);

module.exports = router;
