const Training = require('../models/Training');
const AppError = require('../utils/AppError');
const { pick, requireFields } = require('../utils/pick');
const { withCompany, assignCompany } = require('../utils/companyScope');

const FIELDS = ['candidate', 'batchName', 'firstSession', 'secondSession', 'mockGiven', 'movedToCallTraining', 'finalMock', 'marks', 'notes', 'company'];
const POPULATE = { path: 'candidate', select: 'fullName email phoneNumber' };

const list = async (company) => {
    const data = await Training.find(withCompany({}, company)).populate(POPULATE);
    return { count: data.length, data };
};

const getByCandidate = async (candidateId) => {
    return Training.findOne({ candidate: candidateId }).populate(POPULATE);
};

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    requireFields(payload, ['candidate', 'batchName']);
    return Training.create(payload);
};

const update = async (id, body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    const data = await Training.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
    if (!data) throw new AppError('Training record not found', 404);
    return data;
};

module.exports = { list, getByCandidate, create, update };
