const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const jobRequirementService = require('../services/recruitment/jobRequirementService');

exports.getRequirements = asyncHandler(async (req, res) => {
    const result = await jobRequirementService.list(req.query, req.companyScope);
    sendData(res, result.data, 200, { count: result.count });
});

exports.createRequirement = asyncHandler(async (req, res) => {
    sendData(res, await jobRequirementService.create(req.body, req.companyScope, req.user?._id), 201);
});

exports.updateRequirement = asyncHandler(async (req, res) => {
    sendData(res, await jobRequirementService.update(req.params.id, req.body, req.companyScope));
});

exports.deleteRequirement = asyncHandler(async (req, res) => {
    await jobRequirementService.remove(req.params.id, req.companyScope);
    sendData(res, {});
});
