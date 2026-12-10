const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const vendorService = require('../services/recruitment/vendorService');

exports.getAllVendors = asyncHandler(async (req, res) => {
    const result = await vendorService.list(req.query, req.companyScope);
    sendData(res, result.data, 200, { count: result.count });
});

exports.getVendor = asyncHandler(async (req, res) => {
    sendData(res, await vendorService.getById(req.params.id, req.companyScope));
});

exports.createVendor = asyncHandler(async (req, res) => {
    sendData(res, await vendorService.create(req.body, req.companyScope), 201);
});

exports.updateVendor = asyncHandler(async (req, res) => {
    sendData(res, await vendorService.update(req.params.id, req.body, req.companyScope));
});

exports.deleteVendor = asyncHandler(async (req, res) => {
    await vendorService.remove(req.params.id, req.companyScope);
    sendData(res, {});
});
