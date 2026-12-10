const InterviewEvent = require('../../models/InterviewEvent');
const Candidate = require('../../models/Candidate');
const AppError = require('../../utils/AppError');
const { pick, requireFields } = require('../../utils/pick');
const {
    requireSingleCompanyScope,
    scopeCompanyCode,
    scopeCompanyId,
    withCompany,
} = require('../../utils/companyScope');
const { recordActivity } = require('../dashboard/activityService');

const FIELDS = [
    'candidate', 'candidateName', 'clientName', 'round', 'interviewDate',
    'timezone', 'meetingLink', 'interviewer', 'status', 'feedback', 'company',
];

const prepare = (body, scope) => {
    const payload = pick(body, FIELDS);
    if (!payload.candidate) delete payload.candidate;
    const activeScope = requireSingleCompanyScope(scope);
    const active = scopeCompanyCode(activeScope);
    const activeId = scopeCompanyId(activeScope);
    if (payload.company !== undefined) delete payload.company;
    if (payload.companyId !== undefined) delete payload.companyId;
    if (active) payload.company = active;
    if (activeId) payload.companyId = activeId;
    return payload;
};

const list = async (query, company) => {
    const filter = {};
    if (query.status) filter.status = query.status;

    const data = await InterviewEvent.find(withCompany(filter, company))
        .populate('candidate', 'fullName email technology')
        .sort({ interviewDate: 1 });
    return { count: data.length, data };
};

const create = async (body, company, userId) => {
    const payload = prepare(body, company);
    requireFields(payload, ['candidateName', 'clientName', 'interviewDate']);
    if (payload.candidate && company) {
        const candidate = await Candidate.findOne(withCompany({ _id: payload.candidate }, company)).select('_id').lean();
        if (!candidate) throw new AppError('Candidate does not belong to the active company', 400);
    }
    const data = await InterviewEvent.create(payload);
    if (company && typeof company === 'object') {
        await recordActivity(userId, 'SCHEDULED_INTERVIEW', `Scheduled ${data.round} interview for ${data.candidateName} (${data.clientName})`, company);
    } else {
        await recordActivity(userId, 'SCHEDULED_INTERVIEW', `Scheduled ${data.round} interview for ${data.candidateName} (${data.clientName})`);
    }
    return data;
};

const update = async (id, body, company) => {
    const payload = prepare(body, company);
    if (payload.candidate) {
        const candidate = await Candidate.findOne(withCompany({ _id: payload.candidate }, company)).select('_id').lean();
        if (!candidate) throw new AppError('Candidate does not belong to the active company', 400);
    }
    const data = await InterviewEvent.findOneAndUpdate(withCompany({ _id: id }, company), payload, { new: true, runValidators: true });
    if (!data) throw new AppError('Interview not found', 404);
    return data;
};

const remove = async (id, company) => {
    const data = await InterviewEvent.findOneAndDelete(withCompany({ _id: id }, company));
    if (!data) throw new AppError('Interview not found', 404);
};

module.exports = { list, create, update, remove };
