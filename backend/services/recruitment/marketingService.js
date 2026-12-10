const Marketing = require('../../models/Marketing');
const Candidate = require('../../models/Candidate');
const AppError = require('../../utils/AppError');
const { pick, requireFields } = require('../../utils/pick');
const { withCompany, assignCompany } = require('../../utils/companyScope');

const FIELDS = ['candidate', 'marketingStartDate', 'marketingEmailId', 'vendorSubmissionCount', 'dailySubmissionTracker', 'notes', 'company'];

const list = async (company) => {
    const data = await Marketing.find(withCompany({}, company)).populate('candidate', 'fullName email technology');
    return { count: data.length, data };
};

const getByCandidate = async (candidateId, company) => {
    return Marketing.findOne(withCompany({ candidate: candidateId }, company));
};

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    requireFields(payload, ['candidate', 'marketingEmailId']);
    if (company && company !== 'ALL') {
        const candidate = await Candidate.findOne(withCompany({ _id: payload.candidate }, company)).select('_id').lean();
        if (!candidate) throw new AppError('Candidate does not belong to the active company', 400);
    }
    return Marketing.create(payload);
};

const update = async (id, body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    if (payload.candidate) {
        const candidate = await Candidate.findOne(withCompany({ _id: payload.candidate }, company)).select('_id').lean();
        if (!candidate) throw new AppError('Candidate does not belong to the active company', 400);
    }
    const data = await Marketing.findOneAndUpdate(withCompany({ _id: id }, company), payload, { new: true, runValidators: true });
    if (!data) throw new AppError('Marketing record not found', 404);
    return data;
};

module.exports = { list, getByCandidate, create, update };
