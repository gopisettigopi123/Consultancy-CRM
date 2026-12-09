const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const paymentService = require('../services/finance/paymentService');

exports.getPayments = asyncHandler(async (req, res) => {
    sendData(res, await paymentService.list(req.company));
});

exports.createPayment = asyncHandler(async (req, res) => {
    sendData(res, await paymentService.create(req.body, req.company), 201);
});

exports.updatePayment = asyncHandler(async (req, res) => {
    sendData(res, await paymentService.update(req.params.id, req.body, req.company));
});

exports.deletePayment = asyncHandler(async (req, res) => {
    await paymentService.remove(req.params.id, req.company);
    sendData(res, {});
});
