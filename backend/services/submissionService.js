const Submission = require('../models/Submission');
const AppError = require('../utils/AppError');
const { pick, requireFields } = require('../utils/pick');
const { withCompany, assignCompany } = require('../utils/companyScope');
const { escapeRegex, paginate } = require('../utils/query');

const FIELDS = ['candidate', 'vendor', 'clientName', 'submissionDate', 'rate', 'status', 'company'];

const findDuplicate = async ({ candidate, vendor, clientName }) => {
    if (!candidate) return null;
    const orClauses = [];
    if (vendor) orClauses.push({ vendor });
    if (clientName && String(clientName).trim()) {
        orClauses.push({
            clientName: { $regex: `^${escapeRegex(String(clientName).trim())}$`, $options: 'i' },
        });
    }
    if (!orClauses.length) return null;

    return Submission.findOne({ candidate, $or: orClauses })
        .populate('candidate', 'fullName')
        .populate('vendor', 'vendorName vendorCompany')
        .lean();
};

const list = async (query, company) => {
    const filter = {};
    if (query.status) filter.status = query.status;
    const { page, limit, skip } = paginate(query);
    const scoped = withCompany(filter, company);
    const total = await Submission.countDocuments(scoped);
    const data = await Submission.find(scoped)
        .populate('candidate', 'fullName email technology')
        .populate('vendor', 'vendorName companyName vendorCompany')
        .skip(skip)
        .limit(limit)
        .sort({ submissionDate: -1 });
    return { total, page, pages: Math.ceil(total / limit) || 0, data };
};

const checkDuplicate = async (query) => {
    const existing = await findDuplicate(query);
    return { duplicate: Boolean(existing), existingSubmission: existing };
};

const create = async (body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    requireFields(payload, ['candidate', 'vendor', 'clientName']);
    if (payload.rate !== undefined && payload.rate !== '') payload.rate = Number(payload.rate);

    if (!body.forceCreate) {
        const existing = await findDuplicate(payload);
        if (existing) {
            throw new AppError(
                `Duplicate submission detected: ${existing.candidate?.fullName || 'This candidate'} was already submitted to ${existing.clientName} (${existing.status}).`,
                409,
                { duplicate: true, existingSubmission: existing }
            );
        }
    }

    return Submission.create(payload);
};

const update = async (id, body, company) => {
    const payload = assignCompany(pick(body, FIELDS), company);
    if (payload.rate !== undefined && payload.rate !== '') payload.rate = Number(payload.rate);
    const data = await Submission.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
    if (!data) throw new AppError('Submission not found', 404);
    return data;
};

const getByCandidate = async (candidateId) => {
    return Submission.find({ candidate: candidateId })
        .populate('vendor', 'vendorName vendorCompany')
        .sort({ submissionDate: -1 });
};

module.exports = { list, checkDuplicate, create, update, getByCandidate };
