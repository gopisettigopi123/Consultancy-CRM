const asyncHandler = require('../utils/asyncHandler');
const { sendData } = require('../utils/apiResponse');
const employeeService = require('../services/hr/employeeService');

exports.getEmployees = asyncHandler(async (req, res) => {
    sendData(res, await employeeService.list(req.company));
});

exports.createEmployee = asyncHandler(async (req, res) => {
    sendData(res, await employeeService.create(req.body, req.company), 201);
});

exports.updateEmployee = asyncHandler(async (req, res) => {
    sendData(res, await employeeService.update(req.params.id, req.body, req.company));
});

exports.deleteEmployee = asyncHandler(async (req, res) => {
    await employeeService.remove(req.params.id, req.company);
    sendData(res, {});
});
