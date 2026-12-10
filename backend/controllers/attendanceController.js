const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const attendanceService = require('../services/hr/attendanceService');

exports.getAttendance = asyncHandler(async (req, res) => {
    sendData(res, await attendanceService.list(req.companyScope));
});

exports.createAttendance = asyncHandler(async (req, res) => {
    sendData(res, await attendanceService.create(req.body, req.companyScope), 201);
});

exports.deleteAttendance = asyncHandler(async (req, res) => {
    await attendanceService.remove(req.params.id, req.companyScope);
    sendData(res, {});
});
