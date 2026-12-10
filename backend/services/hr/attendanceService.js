const Attendance = require('../../models/Attendance');
const Employee = require('../../models/Employee');
const AppError = require('../../utils/AppError');
const { pick, requireFields } = require('../../utils/pick');
const { withCompany, assignCompany } = require('../../utils/companyScope');

const FIELDS = ['employee', 'employeeName', 'date', 'checkIn', 'checkOut', 'duration', 'status', 'notes', 'company'];

const list = async (company) => {
    return Attendance.find(withCompany({}, company)).populate('employee', 'name employeeId department').sort({ date: -1, createdAt: -1 });
};

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    if (!payload.employee) delete payload.employee;
    requireFields(payload, ['employeeName', 'date']);
    if (payload.employee && company && company !== 'ALL') {
        const employee = await Employee.findOne(withCompany({ _id: payload.employee }, company)).select('_id').lean();
        if (!employee) throw new AppError('Employee does not belong to the active company', 400);
    }
    return Attendance.create(payload);
};

const remove = async (id, company) => {
    const data = await Attendance.findOneAndDelete(withCompany({ _id: id }, company));
    if (!data) throw new AppError('Attendance record not found', 404);
};

module.exports = { list, create, remove };
