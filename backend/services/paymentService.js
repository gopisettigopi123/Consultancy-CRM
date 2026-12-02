const CandidatePayment = require('../models/CandidatePayment');
const AppError = require('../utils/AppError');
const { pick, requireFields } = require('../utils/pick');

const FIELDS = ['candidate', 'company', 'amount', 'dueDate', 'status'];

const list = async () => {
    return CandidatePayment.find().populate('candidate', 'fullName');
};

const create = async (body) => {
    const payload = pick(body, FIELDS);
    requireFields(payload, ['candidate', 'company', 'amount', 'dueDate']);
    payload.amount = Number(payload.amount);
    const payment = await CandidatePayment.create(payload);
    return CandidatePayment.findById(payment._id).populate('candidate', 'fullName');
};

const update = async (id, body) => {
    const payload = pick(body, FIELDS);
    if (payload.amount !== undefined && payload.amount !== '') payload.amount = Number(payload.amount);
    const payment = await CandidatePayment.findByIdAndUpdate(id, payload, {
        new: true,
        runValidators: true,
    }).populate('candidate', 'fullName');
    if (!payment) throw new AppError('Payment not found', 404);
    return payment;
};

const remove = async (id) => {
    const payment = await CandidatePayment.findByIdAndDelete(id);
    if (!payment) throw new AppError('Payment not found', 404);
};

module.exports = { list, create, update, remove };
