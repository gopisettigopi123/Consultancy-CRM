const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/dashboardController');
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');

router.get('/stats', protect, allowAccess({
    roles: ['Admin Team', 'HR Team', 'Training Team', 'Marketing Team', 'Account'],
    permissions: ['view_dashboard'],
}), getDashboardStats);

module.exports = router;
