const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const dashboardService = require('../services/dashboard/dashboardService');

exports.getDashboardStats = asyncHandler(async (req, res) => {
    sendData(res, await dashboardService.getStats(req.companyScope));
});
