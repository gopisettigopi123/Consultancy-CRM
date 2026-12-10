const AppError = require('../../utils/AppError');
const ResumePromptTemplate = require('../../models/ResumePromptTemplate');
const {
    requireSingleCompanyScope,
    scopeCompanyCode,
    scopeCompanyId,
    withCompany,
} = require('../../utils/companyScope');
const {
    DEFAULT_RESUME_PROMPT_TEMPLATE,
    RESUME_STUDIO_SECTIONS,
} = require('../../constants/resumeStudio');

const numericFields = {
    professionalSummaryPoints: { min: 1, max: 8 },
    responsibilitiesPerClient: { min: 1, max: 12 },
    minimumWordsPerResponsibility: { min: 5, max: 60 },
};
const booleanFields = [
    'humanProfessionalLanguage',
    'currentProjectPresentTense',
    'previousProjectPastTense',
    'preserveOriginalFormatting',
];

const requireCompany = (company) => {
    const normalized = scopeCompanyCode(company);
    if (!normalized || normalized === 'ALL') {
        throw new AppError('Select a single active company to use resume prompt templates.', 400, {}, 'COMPANY_CONTEXT_REQUIRED');
    }
    return normalized;
};

const requireCompanyScope = (company) => requireSingleCompanyScope(company);

const normalizeTemplatePayload = (payload, { partial = false } = {}) => {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        throw new AppError('Prompt template must be an object.', 400, {}, 'INVALID_TEMPLATE');
    }
    const normalized = {};
    const allowed = ['name', 'description', 'customInstructions'];

    for (const field of allowed) {
        if (payload[field] === undefined) continue;
        if (typeof payload[field] !== 'string') {
            throw new AppError(`Invalid ${field} value.`, 400, { field }, 'INVALID_TEMPLATE');
        }
        const maxLength = field === 'name' ? 80 : field === 'description' ? 300 : 2000;
        const value = payload[field].trim();
        if (value.length > maxLength || (field === 'name' && !value)) {
            throw new AppError(`Invalid ${field} length.`, 400, { field, maxLength }, 'INVALID_TEMPLATE');
        }
        normalized[field] = value;
    }

    for (const [field, bounds] of Object.entries(numericFields)) {
        if (payload[field] === undefined) continue;
        const value = Number(payload[field]);
        if (!Number.isInteger(value) || value < bounds.min || value > bounds.max) {
            throw new AppError(`Invalid ${field} value.`, 400, { field, ...bounds }, 'INVALID_TEMPLATE');
        }
        normalized[field] = value;
    }

    for (const field of booleanFields) {
        if (payload[field] === undefined) continue;
        if (typeof payload[field] !== 'boolean') {
            throw new AppError(`Invalid ${field} value.`, 400, { field }, 'INVALID_TEMPLATE');
        }
        normalized[field] = payload[field];
    }

    if (payload.sections !== undefined) {
        if (!Array.isArray(payload.sections) || payload.sections.length === 0
            || payload.sections.some((section) => !RESUME_STUDIO_SECTIONS.includes(section))) {
            throw new AppError('Select one or more valid resume sections.', 400, {}, 'INVALID_TEMPLATE');
        }
        normalized.sections = [...new Set(payload.sections)];
    } else if (!partial) {
        normalized.sections = [...DEFAULT_RESUME_PROMPT_TEMPLATE.sections];
    }

    if (payload.isActive !== undefined) {
        if (typeof payload.isActive !== 'boolean') {
            throw new AppError('Invalid isActive value.', 400, { field: 'isActive' }, 'INVALID_TEMPLATE');
        }
        normalized.isActive = payload.isActive;
    }

    if (!partial) {
        if (!normalized.name) {
            throw new AppError('Template name is required.', 400, { field: 'name' }, 'INVALID_TEMPLATE');
        }
        for (const [field, value] of Object.entries(DEFAULT_RESUME_PROMPT_TEMPLATE)) {
            if (normalized[field] === undefined && field !== 'name' && field !== 'description') {
                normalized[field] = value;
            }
        }
        if (normalized.description === undefined) normalized.description = '';
        if (normalized.customInstructions === undefined) normalized.customInstructions = '';
    } else if (!Object.keys(normalized).length) {
        throw new AppError('Provide at least one template field to update.', 400, {}, 'INVALID_TEMPLATE');
    }

    return normalized;
};

const toPublicTemplate = (template, { includeInstructions = true } = {}) => ({
    _id: template._id,
    name: template.name,
    description: template.description,
    professionalSummaryPoints: template.professionalSummaryPoints,
    responsibilitiesPerClient: template.responsibilitiesPerClient,
    minimumWordsPerResponsibility: template.minimumWordsPerResponsibility,
    humanProfessionalLanguage: template.humanProfessionalLanguage,
    currentProjectPresentTense: template.currentProjectPresentTense,
    previousProjectPastTense: template.previousProjectPastTense,
    preserveOriginalFormatting: template.preserveOriginalFormatting,
    ...(includeInstructions ? { customInstructions: template.customInstructions } : {}),
    sections: template.sections,
    isActive: template.isActive,
    createdAt: template.createdAt,
    updatedAt: template.updatedAt,
});

const listActiveTemplates = async (company) => {
    const activeCompany = requireCompany(company);
    const templates = await ResumePromptTemplate.find(withCompany({ isActive: true }, company))
        .sort({ name: 1 })
        .lean();
    return templates.map((template) => toPublicTemplate(template, { includeInstructions: false }));
};

const listManagedTemplates = async (company) => {
    const activeCompany = requireCompany(company);
    const templates = await ResumePromptTemplate.find(withCompany({}, company))
        .sort({ updatedAt: -1 })
        .lean();
    return templates.map(toPublicTemplate);
};

const getTemplateForGeneration = async (templateId, company) => {
    const activeCompany = requireCompany(company);
    if (!templateId) {
        return { ...DEFAULT_RESUME_PROMPT_TEMPLATE, _id: null };
    }
    const template = await ResumePromptTemplate.findOne(withCompany({
        _id: templateId,
        isActive: true,
    }, company)).lean();
    if (!template) {
        throw new AppError('Selected prompt template is unavailable for the active company.', 404, {}, 'TEMPLATE_NOT_FOUND');
    }
    return toPublicTemplate(template);
};

const createTemplate = async ({ payload, company, userId }) => {
    const activeScope = requireCompanyScope(company);
    const activeCompany = scopeCompanyCode(activeScope);
    const companyId = scopeCompanyId(activeScope);
    const template = await ResumePromptTemplate.create({
        ...normalizeTemplatePayload(payload),
        company: activeCompany,
        ...(companyId ? { companyId } : {}),
        createdBy: userId,
        updatedBy: userId,
    });
    return toPublicTemplate(template.toObject());
};

const updateTemplate = async ({ templateId, payload, company, userId }) => {
    const activeScope = requireCompanyScope(company);
    const activeCompany = scopeCompanyCode(activeScope);
    const companyId = scopeCompanyId(activeScope);
    const template = await ResumePromptTemplate.findOne(withCompany({ _id: templateId }, activeScope));
    if (!template) {
        throw new AppError('Prompt template not found for the active company.', 404, {}, 'TEMPLATE_NOT_FOUND');
    }
    template.set({
        ...normalizeTemplatePayload(payload, { partial: true }),
        updatedBy: userId,
        ...(companyId ? { companyId } : {}),
    });
    await template.save();
    return toPublicTemplate(template.toObject());
};

module.exports = {
    listActiveTemplates,
    listManagedTemplates,
    getTemplateForGeneration,
    createTemplate,
    updateTemplate,
    normalizeTemplatePayload,
    requireCompany,
    requireCompanyScope,
};
