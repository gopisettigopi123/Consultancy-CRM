const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const candidateService = require('../services/candidateService');

exports.getCandidates = asyncHandler(async (req, res) => {
    const result = await candidateService.list(req.query, req.company);
    sendData(res, result.data, 200, {
        total: result.total,
        page: result.page,
        pages: result.pages,
    });
});

exports.getCandidate = asyncHandler(async (req, res) => {
    sendData(res, await candidateService.getById(req.params.id, req.company));
});

exports.createCandidate = asyncHandler(async (req, res) => {
    const data = await candidateService.create(req.body, req.company, req.file, req.user?._id);
    sendData(res, data, 201);
});

exports.updateCandidate = asyncHandler(async (req, res) => {
    const data = await candidateService.update(req.params.id, req.body, req.company, req.file, req.user?._id);
    sendData(res, data);
});

exports.deleteCandidate = asyncHandler(async (req, res) => {
    await candidateService.remove(req.params.id, req.user?._id, req.company);
    sendData(res, {});
});

exports.exportCandidates = asyncHandler(async (req, res) => {
    const csv = await candidateService.exportCsv(req.company);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=candidates.csv');
    res.send(csv);
});
