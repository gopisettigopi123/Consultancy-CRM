const Attendance = require('../models/Attendance');
const AppError = require('../utils/AppError');
const { pick, requireFields } = require('../utils/pick');
const { withCompany, assignCompany } = require('../utils/companyScope');

const FIELDS = ['employee', 'employeeName', 'date', 'checkIn', 'checkOut', 'duration', 'status', 'notes', 'company'];

const list = async (company) => {
    return Attendance.find(withCompany({}, company)).sort({ date: -1, createdAt: -1 });
};

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    if (!payload.employee) delete payload.employee;
    requireFields(payload, ['employeeName', 'date']);
    return Attendance.create(payload);
};

const remove = async (id) => {
    const data = await Attendance.findByIdAndDelete(id);
    if (!data) throw new AppError('Attendance record not found', 404);
};

module.exports = { list, create, remove };
