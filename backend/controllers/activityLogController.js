const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const { listRecent, recordActivity } = require('../services/activityService');

exports.getActivityLogs = asyncHandler(async (req, res) => {
    sendData(res, await listRecent(100));
});

exports.recordActivity = recordActivity;
