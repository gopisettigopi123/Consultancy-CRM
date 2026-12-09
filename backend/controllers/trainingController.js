const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const trainingService = require('../services/training/trainingService');

exports.getAllTraining = asyncHandler(async (req, res) => {
    const result = await trainingService.list(req.company);
    sendData(res, result.data, 200, { count: result.count });
});

exports.getTrainingByCandidate = asyncHandler(async (req, res) => {
    sendData(res, await trainingService.getByCandidate(req.params.candidateId, req.company));
});

exports.createTraining = asyncHandler(async (req, res) => {
    sendData(res, await trainingService.create(req.body, req.company), 201);
});

exports.updateTraining = asyncHandler(async (req, res) => {
    sendData(res, await trainingService.update(req.params.id, req.body, req.company));
});
