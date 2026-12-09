const Employee = require('../../models/Employee');
const AppError = require('../../utils/AppError');
const { pick, requireFields } = require('../../utils/pick');
const { withCompany, assignCompany } = require('../../utils/companyScope');

const FIELDS = ['employeeId', 'name', 'role', 'email', 'phone', 'location', 'department', 'status', 'company'];

const list = async (company) => Employee.find(withCompany({}, company)).sort({ createdAt: -1 });

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    requireFields(payload, ['employeeId', 'name', 'role', 'email']);
    return Employee.create(payload);
};

const update = async (id, body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    const data = await Employee.findOneAndUpdate(withCompany({ _id: id }, company), payload, { new: true, runValidators: true });
    if (!data) throw new AppError('Employee not found', 404);
    return data;
};

const remove = async (id, company) => {
    const data = await Employee.findOneAndDelete(withCompany({ _id: id }, company));
    if (!data) throw new AppError('Employee not found', 404);
};

module.exports = { list, create, update, remove };
