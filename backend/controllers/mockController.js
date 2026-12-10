const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const mockService = require('../services/training/mockService');

exports.getAllMocks = asyncHandler(async (req, res) => {
    const result = await mockService.list(req.companyScope);
    sendData(res, result.data, 200, { count: result.count });
});

exports.getMocksByCandidate = asyncHandler(async (req, res) => {
    sendData(res, await mockService.getByCandidate(req.params.candidateId, req.companyScope));
});

exports.createMock = asyncHandler(async (req, res) => {
    sendData(res, await mockService.create(req.body, req.companyScope), 201);
});

exports.updateMock = asyncHandler(async (req, res) => {
    sendData(res, await mockService.update(req.params.id, req.body, req.companyScope));
});
