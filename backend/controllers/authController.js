const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const authService = require('../services/auth/authService');

exports.registerUser = asyncHandler(async (req, res) => {
    sendSuccess(res, await authService.register(req.body), 201);
});

exports.authUser = asyncHandler(async (req, res) => {
    sendSuccess(res, await authService.login(req.body));
});

exports.getUserProfile = asyncHandler(async (req, res) => {
    sendSuccess(res, await authService.getProfile(req.user._id));
});

exports.updateUserProfile = asyncHandler(async (req, res) => {
    sendSuccess(res, await authService.updateProfile(req.user._id, req.body));
});

exports.logoutUser = asyncHandler(async (req, res) => {
    sendSuccess(res, { message: 'Logged out successfully' });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
    sendSuccess(res, await authService.forgotPassword(req.body.email));
});

exports.resetPassword = asyncHandler(async (req, res) => {
    sendSuccess(res, await authService.resetPassword(req.body));
});
