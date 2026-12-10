const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const paymentService = require('../services/finance/paymentService');

exports.getPayments = asyncHandler(async (req, res) => {
    sendData(res, await paymentService.list(req.companyScope));
});

exports.getPaymentEmployees = asyncHandler(async (req, res) => {
    sendData(res, await paymentService.listEmployees(req.companyScope));
});

exports.createPayment = asyncHandler(async (req, res) => {
    sendData(res, await paymentService.create(req.body, req.companyScope), 201);
});

exports.updatePayment = asyncHandler(async (req, res) => {
    sendData(res, await paymentService.update(req.params.id, req.body, req.companyScope));
});

exports.deletePayment = asyncHandler(async (req, res) => {
    await paymentService.remove(req.params.id, req.companyScope);
    sendData(res, {});
});
