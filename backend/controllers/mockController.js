const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const mockService = require('../services/training/mockService');

exports.getAllMocks = asyncHandler(async (req, res) => {
    const result = await mockService.list(req.company);
    sendData(res, result.data, 200, { count: result.count });
});

exports.getMocksByCandidate = asyncHandler(async (req, res) => {
    sendData(res, await mockService.getByCandidate(req.params.candidateId, req.company));
});

exports.createMock = asyncHandler(async (req, res) => {
    sendData(res, await mockService.create(req.body, req.company), 201);
});

exports.updateMock = asyncHandler(async (req, res) => {
    sendData(res, await mockService.update(req.params.id, req.body, req.company));
});
