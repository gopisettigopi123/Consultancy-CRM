const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const candidateService = require('../services/recruitment/candidateService');
const AppError = require('../utils/AppError');
const storageService = require('../services/core/storageService');
const fs = require('fs');
const path = require('path');

exports.getCandidates = asyncHandler(async (req, res) => {
    const result = await candidateService.list(req.query, req.companyScope);
    sendData(res, result.data, 200, {
        total: result.total,
        page: result.page,
        pages: result.pages,
    });
});

exports.getCandidate = asyncHandler(async (req, res) => {
    sendData(res, await candidateService.getById(req.params.id, req.companyScope));
});

exports.downloadCandidateResume = asyncHandler(async (req, res, next) => {
    const candidate = await candidateService.getById(req.params.id, req.companyScope);
    if (!candidate.resumeUrl) throw new AppError('Resume not found', 404, {}, 'RESUME_NOT_FOUND');

    const filePath = storageService.getResumePath(candidate.resumeUrl);
    try {
        await fs.promises.access(filePath);
    } catch (error) {
        if (error.code === 'ENOENT') {
            throw new AppError('Resume file not found', 404, {}, 'RESUME_NOT_FOUND');
        }
        throw error;
    }

    res.download(filePath, path.basename(filePath), (error) => {
        if (error && !res.headersSent) next(error);
    });
});

exports.createCandidate = asyncHandler(async (req, res) => {
    const data = await candidateService.create(req.body, req.companyScope, req.file, req.user?._id);
    sendData(res, data, 201);
});

exports.updateCandidate = asyncHandler(async (req, res) => {
    const data = await candidateService.update(req.params.id, req.body, req.companyScope, req.file, req.user?._id);
    sendData(res, data);
});

exports.deleteCandidate = asyncHandler(async (req, res) => {
    await candidateService.remove(req.params.id, req.user?._id, req.companyScope);
    sendData(res, {});
});

exports.exportCandidates = asyncHandler(async (req, res) => {
    const csv = await candidateService.exportCsv(req.companyScope);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=candidates.csv');
    res.send(csv);
});
