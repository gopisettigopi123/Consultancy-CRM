const asyncHandler = require('../utils/asyncHandler');
const { sendData, sendSuccess } = require('../utils/apiResponse');
const submissionService = require('../services/recruitment/submissionService');

exports.getAllSubmissions = asyncHandler(async (req, res) => {
    const result = await submissionService.list(req.query, req.companyScope);
    sendData(res, result.data, 200, {
        total: result.total,
        page: result.page,
        pages: result.pages,
    });
});

exports.checkDuplicateSubmission = asyncHandler(async (req, res) => {
    const result = await submissionService.checkDuplicate(req.query, req.companyScope);
    sendSuccess(res, result);
});

exports.createSubmission = asyncHandler(async (req, res) => {
    sendData(res, await submissionService.create(req.body, req.companyScope), 201);
});

exports.updateSubmission = asyncHandler(async (req, res) => {
    sendData(res, await submissionService.update(req.params.id, req.body, req.companyScope));
});

exports.getSubmissionsByCandidate = asyncHandler(async (req, res) => {
    sendData(res, await submissionService.getByCandidate(req.params.candidateId, req.companyScope));
});
