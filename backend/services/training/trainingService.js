const Training = require('../../models/Training');
const Candidate = require('../../models/Candidate');
const AppError = require('../../utils/AppError');
const { pick, requireFields } = require('../../utils/pick');
const { withCompany, assignCompany } = require('../../utils/companyScope');

const FIELDS = ['candidate', 'batchName', 'firstSession', 'secondSession', 'mockGiven', 'movedToCallTraining', 'finalMock', 'marks', 'notes', 'company'];
const POPULATE = { path: 'candidate', select: 'fullName email phoneNumber' };

const list = async (company) => {
    const data = await Training.find(withCompany({}, company)).populate(POPULATE);
    return { count: data.length, data };
};

const getByCandidate = async (candidateId, company) => {
    return Training.findOne(withCompany({ candidate: candidateId }, company)).populate(POPULATE);
};

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    requireFields(payload, ['candidate', 'batchName']);
    if (company && company !== 'ALL') {
        const candidate = await Candidate.findOne(withCompany({ _id: payload.candidate }, company)).select('_id').lean();
        if (!candidate) throw new AppError('Candidate does not belong to the active company', 400);
    }
    return Training.create(payload);
};

const update = async (id, body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    if (payload.candidate) {
        const candidate = await Candidate.findOne(withCompany({ _id: payload.candidate }, company)).select('_id').lean();
        if (!candidate) throw new AppError('Candidate does not belong to the active company', 400);
    }
    const data = await Training.findOneAndUpdate(withCompany({ _id: id }, company), payload, { new: true, runValidators: true });
    if (!data) throw new AppError('Training record not found', 404);
    return data;
};

module.exports = { list, getByCandidate, create, update };
