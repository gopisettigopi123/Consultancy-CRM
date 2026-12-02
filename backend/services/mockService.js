const MockInterview = require('../models/MockInterview');
const AppError = require('../utils/AppError');
const { pick, requireFields } = require('../utils/pick');
const { withCompany, assignCompany } = require('../utils/companyScope');

const FIELDS = ['candidate', 'mockType', 'score', 'feedback', 'date', 'status', 'company'];

const list = async (company) => {
    const data = await MockInterview.find(withCompany({}, company)).populate('candidate', 'fullName email technology');
    return { count: data.length, data };
};

const getByCandidate = async (candidateId) => {
    return MockInterview.find({ candidate: candidateId });
};

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    requireFields(payload, ['candidate', 'mockType', 'feedback']);
    if (payload.score !== undefined && payload.score !== '') payload.score = Number(payload.score);
    return MockInterview.create(payload);
};

const update = async (id, body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    if (payload.score !== undefined && payload.score !== '') payload.score = Number(payload.score);
    const data = await MockInterview.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
    if (!data) throw new AppError('Mock record not found', 404);
    return data;
};

module.exports = { list, getByCandidate, create, update };
