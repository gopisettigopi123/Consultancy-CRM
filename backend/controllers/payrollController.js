const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const payrollService = require('../services/hr/payrollService');

exports.getPayrolls = asyncHandler(async (req, res) => {
    sendData(res, await payrollService.list(req.company));
});

exports.createPayroll = asyncHandler(async (req, res) => {
    sendData(res, await payrollService.create(req.body, req.company), 201);
});

exports.updatePayroll = asyncHandler(async (req, res) => {
    sendData(res, await payrollService.update(req.params.id, req.body, req.company));
});

exports.deletePayroll = asyncHandler(async (req, res) => {
    await payrollService.remove(req.params.id, req.company);
    sendData(res, {});
});
