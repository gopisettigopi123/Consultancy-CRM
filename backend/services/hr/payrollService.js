const Payroll = require('../../models/Payroll');
const Employee = require('../../models/Employee');
const AppError = require('../../utils/AppError');
const { pick, requireFields } = require('../../utils/pick');
const { withCompany, assignCompany } = require('../../utils/companyScope');

const FIELDS = ['paymentId', 'employee', 'employeeName', 'amount', 'month', 'disbursementDate', 'status', 'notes', 'company'];

const list = async (company) => Payroll.find(withCompany({}, company)).populate('employee', 'name employeeId department').sort({ createdAt: -1 });

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    if (!payload.employee) delete payload.employee;
    requireFields(payload, ['paymentId', 'employeeName', 'amount', 'month']);
    payload.amount = Number(payload.amount);
    if (payload.employee && company && company !== 'ALL') {
        const employee = await Employee.findOne(withCompany({ _id: payload.employee }, company)).select('_id').lean();
        if (!employee) throw new AppError('Employee does not belong to the active company', 400);
    }
    return Payroll.create(payload);
};

const update = async (id, body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    if (!payload.employee) delete payload.employee;
    if (payload.amount !== undefined && payload.amount !== '') payload.amount = Number(payload.amount);
    if (payload.employee) {
        const employee = await Employee.findOne(withCompany({ _id: payload.employee }, company)).select('_id').lean();
        if (!employee) throw new AppError('Employee does not belong to the active company', 400);
    }
    const data = await Payroll.findOneAndUpdate(withCompany({ _id: id }, company), payload, { new: true, runValidators: true });
    if (!data) throw new AppError('Payroll record not found', 404);
    return data;
};

const remove = async (id, company) => {
    const data = await Payroll.findOneAndDelete(withCompany({ _id: id }, company));
    if (!data) throw new AppError('Payroll record not found', 404);
};

module.exports = { list, create, update, remove };
