const Marketing = require('../models/Marketing');
const AppError = require('../utils/AppError');
const { pick, requireFields } = require('../utils/pick');
const { withCompany, assignCompany } = require('../utils/companyScope');

const FIELDS = ['candidate', 'marketingStartDate', 'marketingEmailId', 'vendorSubmissionCount', 'dailySubmissionTracker', 'notes', 'company'];

const list = async (company) => {
    const data = await Marketing.find(withCompany({}, company)).populate('candidate', 'fullName email technology');
    return { count: data.length, data };
};

const getByCandidate = async (candidateId) => {
    return Marketing.findOne({ candidate: candidateId });
};

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    requireFields(payload, ['candidate', 'marketingEmailId']);
    return Marketing.create(payload);
};

const update = async (id, body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    const data = await Marketing.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
    if (!data) throw new AppError('Marketing record not found', 404);
    return data;
};

module.exports = { list, getByCandidate, create, update };
