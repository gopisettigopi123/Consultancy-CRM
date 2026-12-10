const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const marketingService = require('../services/recruitment/marketingService');

exports.getAllMarketing = asyncHandler(async (req, res) => {
    const result = await marketingService.list(req.companyScope);
    sendData(res, result.data, 200, { count: result.count });
});

exports.getMarketingByCandidate = asyncHandler(async (req, res) => {
    sendData(res, await marketingService.getByCandidate(req.params.candidateId, req.companyScope));
});

exports.createMarketing = asyncHandler(async (req, res) => {
    sendData(res, await marketingService.create(req.body, req.companyScope), 201);
});

exports.updateMarketing = asyncHandler(async (req, res) => {
    sendData(res, await marketingService.update(req.params.id, req.body, req.companyScope));
});
