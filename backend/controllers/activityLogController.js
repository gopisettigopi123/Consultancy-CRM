const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const { listRecent, recordActivity } = require('../services/dashboard/activityService');

exports.getActivityLogs = asyncHandler(async (req, res) => {
    const roleName = req.user.role?.name || req.user.role;
    const userId = ['Admin', 'Admin Team'].includes(roleName) ? undefined : req.user._id;
    sendData(res, await listRecent(100, userId, req.companyScope));
});

exports.recordActivity = recordActivity;
