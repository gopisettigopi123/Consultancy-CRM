const CandidatePayment = require('../../models/CandidatePayment');
const Candidate = require('../../models/Candidate');
const Employee = require('../../models/Employee');
const AppError = require('../../utils/AppError');
const { pick, requireFields } = require('../../utils/pick');
const { withCompany, assignCompany } = require('../../utils/companyScope');

const FIELDS = ['candidate', 'employee', 'company', 'amount', 'dueDate', 'status', 'paymentId', 'month', 'basicSalary', 'allowances', 'deductions', 'netAmount', 'paymentMode', 'transactionReference', 'notes', 'paidDate'];

const list = async (company) => {
    return CandidatePayment.find(withCompany({}, company)).populate('candidate', 'fullName').populate('employee', 'name employeeId department').sort({ createdAt: -1 });
};

const listEmployees = (company) => Employee.find(withCompany({ status: { $ne: 'Terminated' } }, company)).select('name employeeId role department').sort({ name: 1 });

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    const isEmployeePayment = Boolean(payload.employee);
    requireFields(payload, isEmployeePayment ? ['employee', 'amount', 'month'] : ['candidate', 'company', 'amount', 'dueDate']);
    if (isEmployeePayment) {
        const employee = await Employee.findOne(withCompany({ _id: payload.employee }, company)).select('_id name').lean();
        if (!employee) throw new AppError('Employee does not belong to the active company', 400);
        payload.netAmount = Number(payload.basicSalary || 0) + Number(payload.allowances || 0) - Number(payload.deductions || 0);
        payload.amount = payload.netAmount;
        delete payload.candidate;
        delete payload.dueDate;
    } else if (company && company !== 'ALL') {
        const candidate = await Candidate.findOne(withCompany({ _id: payload.candidate }, company)).select('_id').lean();
        if (!candidate) throw new AppError('Candidate does not belong to the active company', 400);
    }
    payload.amount = Number(payload.amount);
    const payment = await CandidatePayment.create(payload);
    return CandidatePayment.findById(payment._id).populate('candidate', 'fullName').populate('employee', 'name employeeId department');
};

const update = async (id, body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    if (payload.amount !== undefined && payload.amount !== '') payload.amount = Number(payload.amount);
    if (payload.employee) {
        const employee = await Employee.findOne(withCompany({ _id: payload.employee }, company)).select('_id').lean();
        if (!employee) throw new AppError('Employee does not belong to the active company', 400);
    }
    if (payload.candidate) {
        const candidate = await Candidate.findOne(withCompany({ _id: payload.candidate }, company)).select('_id').lean();
        if (!candidate) throw new AppError('Candidate does not belong to the active company', 400);
    }
    const payment = await CandidatePayment.findOneAndUpdate(withCompany({ _id: id }, company), payload, {
        new: true,
        runValidators: true,
    }).populate('candidate', 'fullName').populate('employee', 'name employeeId department');
    if (!payment) throw new AppError('Payment not found', 404);
    return payment;
};

const remove = async (id, company) => {
    const payment = await CandidatePayment.findOneAndDelete(withCompany({ _id: id }, company));
    if (!payment) throw new AppError('Payment not found', 404);
};

module.exports = { list, listEmployees, create, update, remove };
