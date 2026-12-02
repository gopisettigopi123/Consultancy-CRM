const InterviewEvent = require('../models/InterviewEvent');
const AppError = require('../utils/AppError');
const { pick, requireFields } = require('../utils/pick');
const { normalizeCompany } = require('../utils/companyScope');
const { recordActivity } = require('./activityService');

const FIELDS = [
    'candidate', 'candidateName', 'clientName', 'round', 'interviewDate',
    'timezone', 'meetingLink', 'interviewer', 'status', 'feedback', 'company',
];

const prepare = (body, company) => {
    const payload = pick(body, FIELDS);
    if (!payload.candidate) delete payload.candidate;
    const explicit = normalizeCompany(payload.company);
    const active = normalizeCompany(company);
    if (explicit) payload.company = explicit;
    else if (active && payload.company === undefined) payload.company = active;
    else if (!explicit) delete payload.company;
    return payload;
};

const list = async (query, company) => {
    const filter = {};
    const active = query.company || company;
    if (active && active !== 'ALL') {
        const normalized = normalizeCompany(active);
        if (normalized) filter.company = normalized;
    }
    if (query.status) filter.status = query.status;

    const data = await InterviewEvent.find(filter)
        .populate('candidate', 'fullName email technology')
        .sort({ interviewDate: 1 });
    return { count: data.length, data };
};

const create = async (body, company, userId) => {
    const payload = prepare(body, company);
    requireFields(payload, ['candidateName', 'clientName', 'interviewDate']);
    const data = await InterviewEvent.create(payload);
    await recordActivity(userId, 'SCHEDULED_INTERVIEW', `Scheduled ${data.round} interview for ${data.candidateName} (${data.clientName})`);
    return data;
};

const update = async (id, body, company) => {
    const payload = prepare(body, company);
    const data = await InterviewEvent.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
    if (!data) throw new AppError('Interview not found', 404);
    return data;
};

const remove = async (id) => {
    const data = await InterviewEvent.findByIdAndDelete(id);
    if (!data) throw new AppError('Interview not found', 404);
};

module.exports = { list, create, update, remove };
