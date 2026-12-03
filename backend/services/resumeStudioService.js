const fs = require('fs');
const path = require('path');
const AppError = require('../utils/AppError');
const aiConfig = require('../config/aiConfig');
const JobRequirement = require('../models/JobRequirement');
const crmReadService = require('./crmReadService');
const storageService = require('./storageService');
const documentTextService = require('./documentTextService');
const { withCompany } = require('../utils/companyScope');
const { DEFAULT_RESUME_PROMPT_TEMPLATE, RESUME_STUDIO_SECTIONS } = require('../constants/resumeStudio');

const normalizeText = (value) => String(value || '')
    .normalize('NFKC')
    .replace(/\u00ad/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const redactResumePersonalData = (resumeText, candidateName = '') => {
    let sanitized = String(resumeText || '')
        .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email redacted]')
        .replace(/\b(?:phone|mobile|telephone|cell)\s*[:\-|]?\s*\+?[\d().\s-]{7,}/gi, '[phone redacted]')
        .replace(/(?:\+\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/g, '[phone redacted]')
        .replace(/\b(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[^\s)]+/gi, '[profile link redacted]')
        .replace(/^\s*(?:home\s+)?address\s*[:\-].*$/gim, '[address redacted]')
        .replace(/^\s*\d{1,5}\s+[\w.' -]+\s(?:street|st|road|rd|avenue|ave|boulevard|blvd|drive|dr|lane|ln)\b.*$/gim, '[address redacted]');

    if (candidateName.trim()) {
        sanitized = sanitized.replace(new RegExp(escapeRegex(candidateName.trim()), 'gi'), '[candidate name redacted]');
    }
    return sanitized;
};

const isSupportedByResume = (quote, resumeText) => {
    const normalizedQuote = normalizeText(quote);
    return normalizedQuote.length > 0 && normalizeText(resumeText).includes(normalizedQuote);
};

const normalizeExperienceYears = (value) => {
    const years = Number(value);
    if (value === undefined || value === null || String(value).trim() === ''
        || !Number.isFinite(years) || years < 0 || years > 60) {
        throw new AppError('Enter the candidate-verified years of experience (0 to 60).', 400, {}, 'INVALID_EXPERIENCE_YEARS');
    }
    return years;
};

const normalizeManualPrompt = (value) => {
    if (value !== undefined && typeof value !== 'string') {
        throw new AppError('Manual prompt must be text.', 400, {}, 'INVALID_RESUME_PROMPT');
    }
    const prompt = String(value || '').trim();
    if (prompt.length > 4000) {
        throw new AppError('Manual prompt must be no more than 4,000 characters.', 400, {}, 'INVALID_RESUME_PROMPT');
    }
    return prompt;
};

const resolveResumeStudioInput = async ({ body, file }, company) => {
    const candidateId = body.candidateId || null;
    const requirementId = body.requirementId || null;
    const yearsExperience = normalizeExperienceYears(body.yearsExperience);
    const manualPrompt = normalizeManualPrompt(body.manualPrompt);
    const pastedResume = typeof body.resumeText === 'string' ? body.resumeText.trim() : '';
    const pastedJD = typeof body.jdText === 'string' ? body.jdText.trim() : '';
    let candidate = null;
    let requirement = null;

    if (candidateId) {
        const resolved = await crmReadService.getCandidateWithResumeText(candidateId, company, { includeResumeText: false });
        candidate = resolved.candidate;
        if (!candidate) {
            throw new AppError('Selected candidate not found in the active company.', 404, {}, 'CANDIDATE_NOT_FOUND');
        }
    }

    if (requirementId) {
        requirement = await JobRequirement.findOne(
            withCompany({ _id: requirementId }, company),
        )
            .select('jobTitle clientName experienceRequired location mandatorySkills preferredSkills description')
            .lean();
        if (!requirement) {
            throw new AppError('Selected job requirement not found in the active company.', 404, {}, 'REQUIREMENT_NOT_FOUND');
        }
    }

    let resumeText = pastedResume;
    if (file) {
        const extension = path.extname(file.originalname || '').toLowerCase();
        resumeText = await documentTextService.extractDocumentText(file.buffer, extension);
    } else if (!resumeText && candidate?.resumeUrl) {
        const resumePath = storageService.getResumePath(candidate.resumeUrl);
        const extension = path.extname(resumePath).toLowerCase();
        if (['.pdf', '.docx', '.txt'].includes(extension)) {
            const buffer = await fs.promises.readFile(resumePath);
            resumeText = await documentTextService.extractDocumentText(buffer, extension);
        }
    }

    let jdText = pastedJD;
    if (!jdText && requirement) {
        jdText = [
            requirement.jobTitle && `Job title: ${requirement.jobTitle}`,
            requirement.clientName && `Client: ${requirement.clientName}`,
            requirement.experienceRequired && `Experience: ${requirement.experienceRequired}`,
            requirement.location && `Location: ${requirement.location}`,
            requirement.mandatorySkills?.length && `Mandatory skills: ${requirement.mandatorySkills.join(', ')}`,
            requirement.preferredSkills?.length && `Preferred skills: ${requirement.preferredSkills.join(', ')}`,
            requirement.description,
        ].filter(Boolean).join('\n');
    }

    if (jdText.length < 20) {
        throw new AppError('Select a job requirement or provide a job description of at least 20 characters.', 400, {}, 'INVALID_JOB_DESCRIPTION');
    }
    const sanitizedResumeText = redactResumePersonalData(resumeText, candidate?.fullName);
    if (sanitizedResumeText.length < 30) {
        throw new AppError('Select a candidate with a readable resume, upload a PDF/DOCX, or paste at least 30 characters of resume text.', 400, {}, 'INVALID_RESUME_TEXT');
    }
    if (jdText.length > aiConfig.limits.maxInputChars || resumeText.length > aiConfig.limits.maxInputChars) {
        throw new AppError(
            `Resume and job description must each be no more than ${aiConfig.limits.maxInputChars} characters.`,
            413,
            { maxCharacters: aiConfig.limits.maxInputChars },
            'AI_INPUT_TOO_LARGE',
        );
    }

    return {
        candidateId,
        requirementId,
        yearsExperience,
        manualPrompt,
        sourceResumeText: resumeText,
        resumeText: sanitizedResumeText,
        jdText,
        mandatorySkills: requirement?.mandatorySkills || [],
        preferredSkills: requirement?.preferredSkills || [],
    };
};

const calculateMatchScore = (mandatorySkills, preferredSkills) => {
    const getCoverage = (skills) => {
        if (!skills.length) return null;
        const evidencePoints = skills.reduce((total, skill) => (
            total + (skill.evidenceStatus === 'matched' ? 1 : skill.evidenceStatus === 'weak' ? 0.5 : 0)
        ), 0);
        return Math.round((evidencePoints / skills.length) * 100);
    };

    const mandatoryCoveragePercent = getCoverage(mandatorySkills);
    const preferredCoveragePercent = getCoverage(preferredSkills);
    const activeWeights = [];
    if (mandatoryCoveragePercent !== null) activeWeights.push({ coverage: mandatoryCoveragePercent, weight: 80 });
    if (preferredCoveragePercent !== null) activeWeights.push({ coverage: preferredCoveragePercent, weight: 20 });

    const totalWeight = activeWeights.reduce((total, entry) => total + entry.weight, 0);
    const matchScore = totalWeight
        ? Math.round(activeWeights.reduce((total, entry) => total + entry.coverage * entry.weight, 0) / totalWeight)
        : 0;

    return {
        matchScore,
        mandatoryCoveragePercent,
        preferredCoveragePercent,
        methodology: {
            weights: mandatoryCoveragePercent !== null && preferredCoveragePercent !== null
                ? 'Mandatory skills 80%; preferred skills 20%. If only one category is available, it is weighted 100%.'
                : 'Available skill category is weighted 100%.',
            evidenceValues: 'Explicitly evidenced = 1; weak or indirect evidence = 0.5; no evidence = 0.',
            note: 'This is an estimated skill-evidence score, not a hiring decision or guarantee of ATS ranking.',
        },
    };
};

const normalizeSkillCoverage = (entries, expectedSkills, resumeText, fieldName) => {
    if (!Array.isArray(entries)) {
        throw new AppError(`AI response has an invalid ${fieldName} section.`, 502, {}, 'INVALID_AI_RESPONSE');
    }

    const availableEntries = new Map();
    entries.forEach((entry) => {
        if (!entry || typeof entry.skill !== 'string' || typeof entry.evidenceStatus !== 'string' || typeof entry.evidence !== 'string') {
            throw new AppError(`AI response has an invalid ${fieldName} item.`, 502, {}, 'INVALID_AI_RESPONSE');
        }
        const key = normalizeText(entry.skill);
        if (key && !availableEntries.has(key)) availableEntries.set(key, entry);
    });

    const requestedSkills = expectedSkills.length ? expectedSkills : entries.map((entry) => entry.skill.trim()).filter(Boolean);
    return requestedSkills.map((skill) => {
        const entry = availableEntries.get(normalizeText(skill));
        if (!entry || !['matched', 'weak', 'missing'].includes(entry.evidenceStatus)) {
            throw new AppError(`AI response could not validate ${fieldName} for "${skill}".`, 502, {}, 'INVALID_AI_RESPONSE');
        }

        const evidenceIsValid = entry.evidenceStatus !== 'missing' && isSupportedByResume(entry.evidence, resumeText);
        return {
            skill,
            evidenceStatus: evidenceIsValid ? entry.evidenceStatus : 'missing',
            evidence: evidenceIsValid ? entry.evidence.trim() : '',
        };
    });
};

const normalizeStringList = (value, fieldName) => {
    if (!Array.isArray(value) || value.some((entry) => typeof entry !== 'string')) {
        throw new AppError(`AI response has an invalid ${fieldName} section.`, 502, {}, 'INVALID_AI_RESPONSE');
    }
    return value.map((entry) => entry.trim()).filter(Boolean);
};

const normalizeClientExperience = (value, resumeText) => {
    if (!Array.isArray(value) || value.some((entry) => (
        !entry ||
        typeof entry.clientOrProject !== 'string' ||
        typeof entry.roleTitle !== 'string' ||
        typeof entry.dates !== 'string' ||
        typeof entry.relevance !== 'string' ||
        typeof entry.suggestion !== 'string' ||
        !Array.isArray(entry.evidenceQuotes) ||
        entry.evidenceQuotes.some((quote) => typeof quote !== 'string')
    ))) {
        throw new AppError('AI response has an invalid client experience section.', 502, {}, 'INVALID_AI_RESPONSE');
    }
    return value
        .map((entry) => ({
            clientOrProject: entry.clientOrProject.trim(),
            roleTitle: typeof entry.roleTitle === 'string' ? entry.roleTitle.trim() : '',
            dates: typeof entry.dates === 'string' ? entry.dates.trim() : '',
            relevance: typeof entry.relevance === 'string' ? entry.relevance.trim() : '',
            suggestion: typeof entry.suggestion === 'string' ? entry.suggestion.trim() : '',
            evidenceQuotes: entry.evidenceQuotes
                .filter((quote) => typeof quote === 'string' && isSupportedByResume(quote, resumeText))
                .map((quote) => quote.trim()),
        }))
        .filter((entry) => (
            entry.clientOrProject &&
            isSupportedByResume(entry.clientOrProject, resumeText) &&
            (!entry.roleTitle || isSupportedByResume(entry.roleTitle, resumeText)) &&
            (!entry.dates || isSupportedByResume(entry.dates, resumeText)) &&
            entry.evidenceQuotes.length > 0
        ));
};

const normalizeResumeStudioResult = (raw, { resumeText, mandatorySkills = [], preferredSkills = [] }) => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        throw new AppError('AI returned an invalid resume analysis.', 502, {}, 'INVALID_AI_RESPONSE');
    }
    for (const field of ['relevantExperience', 'domainExperience']) {
        if (typeof raw[field] !== 'string') {
            throw new AppError(`AI response has an invalid ${field} section.`, 502, {}, 'INVALID_AI_RESPONSE');
        }
    }

    const mandatorySkillCoverage = normalizeSkillCoverage(
        raw.mandatorySkillCoverage,
        mandatorySkills,
        resumeText,
        'mandatory skill coverage',
    );
    const preferredSkillCoverage = normalizeSkillCoverage(
        raw.preferredSkillCoverage,
        preferredSkills,
        resumeText,
        'preferred skill coverage',
    );
    const scoring = calculateMatchScore(mandatorySkillCoverage, preferredSkillCoverage);

    return {
        ...scoring,
        mandatorySkillCoverage,
        preferredSkillCoverage,
        matchingSkills: [...mandatorySkillCoverage, ...preferredSkillCoverage]
            .filter((entry) => entry.evidenceStatus === 'matched')
            .map((entry) => entry.skill),
        missingSkills: [...mandatorySkillCoverage, ...preferredSkillCoverage]
            .filter((entry) => entry.evidenceStatus === 'missing')
            .map((entry) => entry.skill),
        weaklyDemonstratedSkills: [...mandatorySkillCoverage, ...preferredSkillCoverage]
            .filter((entry) => entry.evidenceStatus === 'weak')
            .map((entry) => entry.skill),
        relevantExperience: raw.relevantExperience.trim(),
        domainExperience: raw.domainExperience.trim(),
        certificationGaps: normalizeStringList(raw.certificationGaps, 'certification gaps'),
        clientExperience: normalizeClientExperience(raw.clientExperience, resumeText),
        hiringManagerConcerns: normalizeStringList(raw.hiringManagerConcerns, 'hiring manager concerns'),
        recommendations: normalizeStringList(raw.recommendations, 'recommendations'),
    };
};

const normalizeResumeStudioSuggestions = (raw, {
    resumeText,
    sections = RESUME_STUDIO_SECTIONS,
    template = {},
}) => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !Array.isArray(raw.suggestions)) {
        throw new AppError('AI returned an invalid resume suggestions response.', 502, {}, 'INVALID_AI_RESPONSE');
    }
    if (raw.suggestions.length > 40) {
        throw new AppError('AI returned too many resume suggestions.', 502, {}, 'INVALID_AI_RESPONSE');
    }

    const activeSections = template.sections || sections;
    const summaryLimit = Number.isInteger(template.professionalSummaryPoints)
        ? template.professionalSummaryPoints
        : DEFAULT_RESUME_PROMPT_TEMPLATE.professionalSummaryPoints;
    const responsibilitiesLimit = Number.isInteger(template.responsibilitiesPerClient)
        ? template.responsibilitiesPerClient
        : DEFAULT_RESUME_PROMPT_TEMPLATE.responsibilitiesPerClient;
    let summaryCount = 0;
    const responsibilityCounts = new Map();
    const suggestions = raw.suggestions
            .map((entry, index) => {
                if (!entry || typeof entry !== 'object' || Array.isArray(entry)
                    || typeof entry.section !== 'string'
                    || typeof entry.originalText !== 'string'
                    || typeof entry.suggestedText !== 'string'
                    || typeof entry.targetClient !== 'string'
                    || typeof entry.evidence !== 'string'
                    || typeof entry.rationale !== 'string'
                    || !RESUME_STUDIO_SECTIONS.includes(entry.section)) {
                    throw new AppError('AI returned an invalid resume suggestion item.', 502, {}, 'INVALID_AI_RESPONSE');
                }

                const suggestedText = entry.suggestedText.trim();
                if (!suggestedText || suggestedText.length > 2000
                    || entry.originalText.length > 1000
                    || entry.targetClient.length > 160
                    || entry.evidence.length > 1000
                    || entry.rationale.length > 1000) {
                    throw new AppError('AI returned an invalid suggested text length.', 502, {}, 'INVALID_AI_RESPONSE');
                }
                if (!activeSections.includes(entry.section)) return null;

                const originalText = isSupportedByResume(entry.originalText, resumeText)
                    ? entry.originalText.trim()
                    : '';
                const evidence = isSupportedByResume(entry.evidence, resumeText)
                    ? entry.evidence.trim()
                    : '';
                const targetClient = isSupportedByResume(entry.targetClient, resumeText)
                    ? entry.targetClient.trim()
                    : '';
                const needsClient = entry.section === 'client_responsibilities'
                    || entry.section === 'project_descriptions'
                    || entry.section === 'environment';
                const evidenceBacked = Boolean(evidence) && (!needsClient || Boolean(targetClient));
                if (entry.section === 'professional_summary') {
                    if (summaryCount >= summaryLimit) return null;
                    summaryCount += 1;
                }
                if (entry.section === 'client_responsibilities') {
                    const clientKey = normalizeText(targetClient) || 'unassigned';
                    const count = responsibilityCounts.get(clientKey) || 0;
                    if (count >= responsibilitiesLimit) return null;
                    responsibilityCounts.set(clientKey, count + 1);
                }
                const minimumWords = Number.isInteger(template.minimumWordsPerResponsibility)
                    ? template.minimumWordsPerResponsibility
                    : DEFAULT_RESUME_PROMPT_TEMPLATE.minimumWordsPerResponsibility;

                return {
                    id: `suggestion-${index + 1}`,
                    section: entry.section,
                    originalText,
                    suggestedText,
                    targetClient,
                    evidence,
                    rationale: entry.rationale.trim().slice(0, 1000),
                    verificationStatus: evidenceBacked ? 'evidence-backed' : 'unverified',
                    wordCountWarning: entry.section === 'client_responsibilities'
                        && suggestedText.split(/\s+/).filter(Boolean).length < minimumWords,
                    recruiterConfirmed: false,
                    status: 'pending',
                };
            })
            .filter(Boolean);

    return {
        suggestions,
    };
};

const buildTailoredResumeText = (sourceResumeText, generatedSuggestions) => {
    if (!Array.isArray(generatedSuggestions)) {
        throw new AppError('Resume updates could not be generated.', 502, {}, 'INVALID_AI_RESPONSE');
    }

    let resumeText = String(sourceResumeText || '');
    const verifiedSuggestions = generatedSuggestions.filter((entry) => (
        entry
        && entry.verificationStatus === 'evidence-backed'
        && typeof entry.section === 'string'
        && RESUME_STUDIO_SECTIONS.includes(entry.section)
        && typeof entry.suggestedText === 'string'
        && entry.suggestedText.trim()
        && typeof entry.evidence === 'string'
        && isSupportedByResume(entry.evidence, sourceResumeText)
    ));
    if (!verifiedSuggestions.length) {
        throw new AppError('The generated edits could not be matched to readable text in this resume. Try a text-readable PDF/DOCX or paste the resume text, then generate again.', 422, {}, 'NO_VERIFIED_RESUME_UPDATES');
    }

    const sectionLabels = {
        professional_summary: 'PROFESSIONAL SUMMARY',
        technical_skills: 'TECHNICAL SKILLS',
        client_responsibilities: 'CLIENT RESPONSIBILITIES',
        project_descriptions: 'PROJECT DESCRIPTIONS',
        environment: 'ENVIRONMENT / TECHNOLOGIES',
    };
    const additions = new Map();
    verifiedSuggestions.forEach((entry) => {
        const excerpt = typeof entry.originalText === 'string' ? entry.originalText.trim() : '';
        if (excerpt) {
            const excerptPattern = new RegExp(
                excerpt.split(/\s+/).map(escapeRegex).join('\\s+'),
                'i',
            );
            if (excerptPattern.test(resumeText)) {
                resumeText = resumeText.replace(excerptPattern, entry.suggestedText.trim());
                return;
            }
        }

        if (!additions.has(entry.section)) additions.set(entry.section, []);
        additions.get(entry.section).push([
            entry.targetClient ? `Project: ${entry.targetClient}` : '',
            `- ${entry.suggestedText.trim()}`,
        ].filter(Boolean).join('\n'));
    });

    const appendedSections = [...additions.entries()].map(([section, entries]) => (
        `${sectionLabels[section]}\n${entries.join('\n')}`
    ));
    if (appendedSections.length) {
        resumeText = `${resumeText.trim()}\n\n${appendedSections.join('\n\n')}`;
    }

    return `${resumeText.trim()}\n`;
};

const applyApprovedSuggestions = (resumeText, approvedSuggestions) => {
    const suggestions = parseApprovedSuggestions(approvedSuggestions);
    if (!Array.isArray(suggestions) || suggestions.length === 0 || suggestions.length > 40) {
        throw new AppError('Select between 1 and 40 approved suggestions to recalculate the match.', 400, {}, 'INVALID_APPROVED_SUGGESTIONS');
    }

    const additions = normalizeApprovedSuggestions(suggestions).map((entry) => (
        `[${entry.section}${entry.targetClient ? ` — ${entry.targetClient}` : ''}]\n${entry.suggestedText}`
    ));

    const augmentedResume = `${resumeText}\n\n[Recruiter-confirmed draft additions for temporary match recalculation]\n${additions.join('\n\n')}`;
    if (augmentedResume.length > aiConfig.limits.maxInputChars) {
        throw new AppError(
            `Resume and approved suggestions must be no more than ${aiConfig.limits.maxInputChars} characters.`,
            413,
            { maxCharacters: aiConfig.limits.maxInputChars },
            'AI_INPUT_TOO_LARGE',
        );
    }
    return augmentedResume;
};

const parseApprovedSuggestions = (value) => {
    if (typeof value !== 'string') return value;
    try {
        return JSON.parse(value);
    } catch {
        throw new AppError('Approved suggestions must be valid JSON.', 400, {}, 'INVALID_APPROVED_SUGGESTIONS');
    }
};

const normalizeApprovedSuggestions = (value) => {
    const suggestions = parseApprovedSuggestions(value);
    if (!Array.isArray(suggestions) || suggestions.length === 0 || suggestions.length > 40) {
        throw new AppError('Select between 1 and 40 approved suggestions.', 400, {}, 'INVALID_APPROVED_SUGGESTIONS');
    }

    return suggestions.map((entry) => {
        if (!entry || typeof entry !== 'object' || entry.status !== 'accepted'
            || entry.recruiterConfirmed !== true
            || typeof entry.section !== 'string' || !RESUME_STUDIO_SECTIONS.includes(entry.section)
            || typeof entry.suggestedText !== 'string'
            || !entry.suggestedText.trim() || entry.suggestedText.length > 2000
            || (entry.targetClient !== undefined && (typeof entry.targetClient !== 'string' || entry.targetClient.length > 160))) {
            throw new AppError('Each change must be accepted and explicitly confirmed by a recruiter.', 400, {}, 'UNCONFIRMED_RESUME_CHANGES');
        }
        return {
            section: entry.section,
            targetClient: entry.targetClient?.trim() || '',
            suggestedText: entry.suggestedText.trim(),
        };
    });
};

const buildResumeStudioExport = (sourceResumeText, approvedSuggestions) => {
    const suggestions = normalizeApprovedSuggestions(approvedSuggestions);
    const sectionLabels = {
        professional_summary: 'Professional Summary',
        technical_skills: 'Technical Skills',
        client_responsibilities: 'Client Responsibilities',
        project_descriptions: 'Project Descriptions',
        environment: 'Environment / Technologies',
    };
    const additions = suggestions.map((entry) => [
        sectionLabels[entry.section],
        entry.targetClient ? `Project: ${entry.targetClient}` : '',
        `- ${entry.suggestedText}`,
    ].filter(Boolean).join('\n'));

    return `${String(sourceResumeText || '').trim()}\n\nJOB-TARGETED UPDATES (RECRUITER-APPROVED)\n\n${additions.join('\n\n')}\n`;
};

module.exports = {
    resolveResumeStudioInput,
    calculateMatchScore,
    normalizeResumeStudioResult,
    normalizeResumeStudioSuggestions,
    applyApprovedSuggestions,
    buildResumeStudioExport,
    normalizeExperienceYears,
    normalizeManualPrompt,
    buildTailoredResumeText,
    redactResumePersonalData,
};
