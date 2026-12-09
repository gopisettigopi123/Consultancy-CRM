const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const interviewService = require('../services/recruitment/interviewService');

exports.getInterviews = asyncHandler(async (req, res) => {
    const result = await interviewService.list(req.query, req.company);
    sendData(res, result.data, 200, { count: result.count });
});

exports.createInterview = asyncHandler(async (req, res) => {
    sendData(res, await interviewService.create(req.body, req.company, req.user?._id), 201);
});

exports.updateInterview = asyncHandler(async (req, res) => {
    sendData(res, await interviewService.update(req.params.id, req.body, req.company));
});

exports.deleteInterview = asyncHandler(async (req, res) => {
    await interviewService.remove(req.params.id, req.company);
    sendData(res, {});
});
