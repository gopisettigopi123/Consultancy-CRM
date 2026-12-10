const MockInterview = require('../../models/MockInterview');
const Candidate = require('../../models/Candidate');
const AppError = require('../../utils/AppError');
const { pick, requireFields } = require('../../utils/pick');
const { withCompany, assignCompany } = require('../../utils/companyScope');

const FIELDS = ['candidate', 'mockType', 'score', 'feedback', 'date', 'status', 'company'];

const list = async (company) => {
    const data = await MockInterview.find(withCompany({}, company)).populate('candidate', 'fullName email technology');
    return { count: data.length, data };
};

const getByCandidate = async (candidateId, company) => {
    return MockInterview.find(withCompany({ candidate: candidateId }, company));
};

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    requireFields(payload, ['candidate', 'mockType', 'feedback']);
    if (company && company !== 'ALL') {
        const candidate = await Candidate.findOne(withCompany({ _id: payload.candidate }, company)).select('_id').lean();
        if (!candidate) throw new AppError('Candidate does not belong to the active company', 400);
    }
    if (payload.score !== undefined && payload.score !== '') payload.score = Number(payload.score);
    return MockInterview.create(payload);
};

const update = async (id, body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    if (payload.candidate) {
        const candidate = await Candidate.findOne(withCompany({ _id: payload.candidate }, company)).select('_id').lean();
        if (!candidate) throw new AppError('Candidate does not belong to the active company', 400);
    }
    if (payload.score !== undefined && payload.score !== '') payload.score = Number(payload.score);
    const data = await MockInterview.findOneAndUpdate(withCompany({ _id: id }, company), payload, { new: true, runValidators: true });
    if (!data) throw new AppError('Mock record not found', 404);
    return data;
};

module.exports = { list, getByCandidate, create, update };
