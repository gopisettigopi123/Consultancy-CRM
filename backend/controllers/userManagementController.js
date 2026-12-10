const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const userManagementService = require('../services/auth/userManagementService');

exports.getPermissions = asyncHandler(async (req, res) => {
    sendData(res, await userManagementService.listPermissions());
});

exports.createPermission = asyncHandler(async (req, res) => {
    sendData(res, await userManagementService.createPermission(req.body), 201);
});

exports.deletePermission = asyncHandler(async (req, res) => {
    await userManagementService.deletePermission(req.params.id);
    sendData(res, {});
});

exports.getRoles = asyncHandler(async (req, res) => {
    sendData(res, await userManagementService.listRoles());
});

exports.createRole = asyncHandler(async (req, res) => {
    sendData(res, await userManagementService.createRole(req.body), 201);
});

exports.updateRole = asyncHandler(async (req, res) => {
    sendData(res, await userManagementService.updateRole(req.params.id, req.body));
});

exports.deleteRole = asyncHandler(async (req, res) => {
    await userManagementService.deleteRole(req.params.id);
    sendData(res, {});
});

exports.getUsers = asyncHandler(async (req, res) => {
    sendData(res, await userManagementService.listUsers(req.user, req.companyScope));
});

exports.createUser = asyncHandler(async (req, res) => {
    sendData(res, await userManagementService.createUser(req.body, req.user, req.companyScope), 201);
});

exports.updateUserRole = asyncHandler(async (req, res) => {
    sendData(res, await userManagementService.updateUserRole(
        req.params.id,
        req.body.role,
        req.body.allowedCompanies,
        req.user,
        req.companyScope
    ));
});

exports.deleteUser = asyncHandler(async (req, res) => {
    await userManagementService.deleteUser(req.params.id, req.user._id, req.user, req.companyScope);
    sendData(res, {});
});
