const JobRequirement = require('../../models/JobRequirement');
const Vendor = require('../../models/Vendor');
const AppError = require('../../utils/AppError');
const { pick, toStringList } = require('../../utils/pick');
const {
    requireSingleCompanyScope,
    scopeCompanyCode,
    scopeCompanyId,
    withCompany,
} = require('../../utils/companyScope');
const { contains } = require('../../utils/query');
const { recordActivity } = require('../dashboard/activityService');

const FIELDS = [
    'jobTitle', 'clientName', 'vendor', 'vendorName', 'company', 'experienceRequired',
    'location', 'workArrangement', 'employmentType', 'rate', 'duration',
    'mandatorySkills', 'preferredSkills', 'description', 'status', 'priority',
];

const prepare = (body, scope, userId) => {
    const payload = pick(body, FIELDS);
    if (payload.mandatorySkills !== undefined) payload.mandatorySkills = toStringList(payload.mandatorySkills);
    if (payload.preferredSkills !== undefined) payload.preferredSkills = toStringList(payload.preferredSkills);
    if (!payload.vendor) delete payload.vendor;

    const activeScope = requireSingleCompanyScope(scope);
    const active = scopeCompanyCode(activeScope);
    const activeId = scopeCompanyId(activeScope);
    if (payload.company !== undefined) delete payload.company;
    if (payload.companyId !== undefined) delete payload.companyId;
    if (active) payload.company = active;
    if (activeId) payload.companyId = activeId;

    if (userId && body.createdBy === undefined) payload.createdBy = userId;
    return payload;
};

const list = async (query, company) => {
    const filter = {};
    if (query.status) filter.status = query.status;
    if (query.search) {
        const rx = contains(query.search);
        filter.$or = [
            { jobTitle: rx },
            { clientName: rx },
            { vendorName: rx },
            { requirementCode: rx },
            { location: rx },
        ];
    }

    const data = await JobRequirement.find(withCompany(filter, company))
        .populate('vendor', 'vendorName vendorCompany')
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 });
    return { count: data.length, data };
};

const create = async (body, company, userId) => {
    const payload = prepare(body, company, userId);
    if (!payload.jobTitle || !payload.clientName) {
        throw new AppError('Missing required fields: jobTitle, clientName', 400);
    }
    if (payload.vendor && company) {
        const vendor = await Vendor.findOne(withCompany({ _id: payload.vendor }, company)).select('_id').lean();
        if (!vendor) throw new AppError('Vendor does not belong to the active company', 400);
    }
    const data = await JobRequirement.create(payload);
    if (company && typeof company === 'object') {
        await recordActivity(userId, 'CREATED_REQUIREMENT', `Created requirement ${data.requirementCode}: ${data.jobTitle} (${data.clientName})`, company);
    } else {
        await recordActivity(userId, 'CREATED_REQUIREMENT', `Created requirement ${data.requirementCode}: ${data.jobTitle} (${data.clientName})`);
    }
    return data;
};

const update = async (id, body, company) => {
    const payload = prepare(body, company);
    delete payload.createdBy;
    if (payload.vendor) {
        const vendor = await Vendor.findOne(withCompany({ _id: payload.vendor }, company)).select('_id').lean();
        if (!vendor) throw new AppError('Vendor does not belong to the active company', 400);
    }
    const data = await JobRequirement.findOneAndUpdate(withCompany({ _id: id }, company), payload, { new: true, runValidators: true });
    if (!data) throw new AppError('Requirement not found', 404);
    return data;
};

const remove = async (id, company) => {
    const data = await JobRequirement.findOneAndDelete(withCompany({ _id: id }, company));
    if (!data) throw new AppError('Requirement not found', 404);
};

module.exports = { list, create, update, remove };
