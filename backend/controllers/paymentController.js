const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const paymentService = require('../services/paymentService');

exports.getPayments = asyncHandler(async (req, res) => {
    sendData(res, await paymentService.list());
});

exports.createPayment = asyncHandler(async (req, res) => {
    sendData(res, await paymentService.create(req.body), 201);
});

exports.updatePayment = asyncHandler(async (req, res) => {
    sendData(res, await paymentService.update(req.params.id, req.body));
});

exports.deletePayment = asyncHandler(async (req, res) => {
    await paymentService.remove(req.params.id);
    sendData(res, {});
});
