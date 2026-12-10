const Candidate = require('../../models/Candidate');
const AppError = require('../../utils/AppError');
const { pick, toStringList, requireFields } = require('../../utils/pick');
const { withCompany, assignCompany } = require('../../utils/companyScope');
const { contains, paginate } = require('../../utils/query');
const { recordActivity } = require('../dashboard/activityService');

const FIELDS = [
    'fullName', 'email', 'phoneNumber', 'technology', 'experience',
    'linkedinProfile', 'location', 'drivingLicense', 'whatsappNumber', 'company',
];

const buildPayload = (body, company, file) => {
    const payload = pick(body, FIELDS);
    if (payload.drivingLicense !== undefined) {
        payload.drivingLicense = toStringList(payload.drivingLicense);
    }
    if (payload.experience !== undefined && payload.experience !== '') {
        payload.experience = Number(payload.experience);
    }
    assignCompany(payload, company);
    if (file) payload.resumeUrl = `/uploads/${file.filename}`;
    return payload;
};

const list = async (query, company) => {
    const filter = {};
    if (query.technology) filter.technology = contains(query.technology);
    if (query.location) filter.location = contains(query.location);
    if (query.search) {
        filter.$or = [
            { fullName: contains(query.search) },
            { email: contains(query.search) },
        ];
    }

    const { page, limit, skip } = paginate(query);
    const scoped = withCompany(filter, company);
    const total = await Candidate.countDocuments(scoped);
    const data = await Candidate.find(scoped).skip(skip).limit(limit).sort({ createdAt: -1 });

    return { total, page, pages: Math.ceil(total / limit) || 0, data };
};

const getById = async (id, company) => {
    const candidate = await Candidate.findOne(withCompany({ _id: id }, company));
    if (!candidate) throw new AppError('Candidate not found', 404);
    return candidate;
};

const create = async (body, company, file, userId) => {
    const payload = buildPayload(body, company, file);
    requireFields(payload, ['fullName', 'email', 'phoneNumber', 'technology', 'experience']);
    const candidate = await Candidate.create(payload);
    if (company && typeof company === 'object') {
        await recordActivity(userId, 'CREATED_CANDIDATE', `Created candidate: ${candidate.fullName}`, company);
    } else {
        await recordActivity(userId, 'CREATED_CANDIDATE', `Created candidate: ${candidate.fullName}`);
    }
    return candidate;
};

const update = async (id, body, company, file, userId) => {
    const payload = buildPayload(body, company, file);
    if (!file) delete payload.resumeUrl;
    const candidate = await Candidate.findOneAndUpdate(withCompany({ _id: id }, company), payload, { new: true, runValidators: true });
    if (!candidate) throw new AppError('Candidate not found', 404);
    if (company && typeof company === 'object') {
        await recordActivity(userId, 'UPDATED_CANDIDATE', `Updated candidate: ${candidate.fullName}`, company);
    } else {
        await recordActivity(userId, 'UPDATED_CANDIDATE', `Updated candidate: ${candidate.fullName}`);
    }
    return candidate;
};

const remove = async (id, userId, company) => {
    const candidate = await Candidate.findOneAndDelete(withCompany({ _id: id }, company));
    if (!candidate) throw new AppError('Candidate not found', 404);
    if (company && typeof company === 'object') {
        await recordActivity(userId, 'DELETED_CANDIDATE', `Deleted candidate: ${candidate.fullName}`, company);
    } else {
        await recordActivity(userId, 'DELETED_CANDIDATE', `Deleted candidate: ${candidate.fullName}`);
    }
};

const exportCsv = async (company) => {
    const candidates = await Candidate.find(withCompany({}, company));
    const headers = ['Full Name', 'Email', 'Phone', 'WhatsApp Number', 'Technology', 'Experience', 'Location', 'Driving License', 'LinkedIn', 'Company'];
    const rows = candidates.map((candidate) => [
        candidate.fullName,
        candidate.email,
        candidate.phoneNumber,
        candidate.whatsappNumber || '',
        candidate.technology,
        candidate.experience,
        candidate.location || '',
        candidate.drivingLicense?.join('; ') || '',
        candidate.linkedinProfile || '',
        candidate.company || '',
    ]);

    const csv = [headers, ...rows]
        .map((row) => row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
        .join('\n');
    return `${csv}\n`;
};

module.exports = { list, getById, create, update, remove, exportCsv };
