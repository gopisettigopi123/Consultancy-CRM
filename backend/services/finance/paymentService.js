const CandidatePayment = require('../../models/CandidatePayment');
const Candidate = require('../../models/Candidate');
const AppError = require('../../utils/AppError');
const { pick, requireFields } = require('../../utils/pick');
const { withCompany, assignCompany } = require('../../utils/companyScope');

const FIELDS = ['candidate', 'company', 'amount', 'dueDate', 'status'];

const list = async (company) => {
    return CandidatePayment.find(withCompany({}, company)).populate('candidate', 'fullName');
};

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    requireFields(payload, ['candidate', 'company', 'amount', 'dueDate']);
    if (company && company !== 'ALL') {
        const candidate = await Candidate.findOne(withCompany({ _id: payload.candidate }, company)).select('_id').lean();
        if (!candidate) throw new AppError('Candidate does not belong to the active company', 400);
    }
    payload.amount = Number(payload.amount);
    const payment = await CandidatePayment.create(payload);
    return CandidatePayment.findById(payment._id).populate('candidate', 'fullName');
};

const update = async (id, body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    if (payload.amount !== undefined && payload.amount !== '') payload.amount = Number(payload.amount);
    const payment = await CandidatePayment.findOneAndUpdate(withCompany({ _id: id }, company), payload, {
        new: true,
        runValidators: true,
    }).populate('candidate', 'fullName');
    if (!payment) throw new AppError('Payment not found', 404);
    return payment;
};

const remove = async (id, company) => {
    const payment = await CandidatePayment.findOneAndDelete(withCompany({ _id: id }, company));
    if (!payment) throw new AppError('Payment not found', 404);
};

module.exports = { list, create, update, remove };
