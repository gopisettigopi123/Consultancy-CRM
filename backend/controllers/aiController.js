const aiConfig = require('../config/aiConfig');
const aiService = require('../services/aiService');
const crmReadService = require('../services/crmReadService');
const AIAnalysisHistory = require('../models/AIAnalysisHistory');
const AIUsage = require('../models/AIUsage');
const ActivityLog = require('../models/ActivityLog');
const JobRequirement = require('../models/JobRequirement');
const Candidate = require('../models/Candidate');
const { withCompany } = require('../utils/companyScope');
const resumeStudioService = require('../services/resumeStudioService');
const resumePromptTemplateService = require('../services/resumePromptTemplateService');
const { classifyProviderError } = require('../services/aiRequestPolicy');

const getTodayKey = () => new Date().toISOString().slice(0, 10);

const respondAIError = (res, error) => {
    if (error?.code && Number.isInteger(error.statusCode)) {
        return res.status(error.statusCode).json({
            success: false,
            error: error.message,
            code: error.code,
            ...(error.extra || {}),
        });
    }

    const safeError = classifyProviderError(error);
    return res.status(safeError.statusCode).json({
        success: false,
        error: safeError.message,
        code: safeError.code,
    });
};

const safeLogActivity = async (userId, action, details) => {
    try {
        await ActivityLog.create({ user: userId, action, details });
    } catch {
        // Non-blocking audit log
    }
};

// @desc    Get AI Hub configuration status, feature flags & user quota
// @route   GET /api/ai/status
// @access  Private (use_ai_hub)
exports.getAIStatus = async (req, res) => {
    try {
        const todayKey = getTodayKey();
        const usageQuery = { user: req.user._id, dateKey: todayKey, cached: false, success: true };
        if (req.company && req.company !== 'ALL') usageQuery.company = req.company;
        const [usedToday, costAgg] = await Promise.all([
            AIUsage.countDocuments(usageQuery),
            AIUsage.aggregate([
                { $match: req.company && req.company !== 'ALL'
                    ? { user: req.user._id, company: req.company }
                    : { user: req.user._id } },
                { $group: { _id: null, totalCost: { $sum: '$estimatedCostUsd' }, totalTokens: { $sum: '$totalTokens' }, totalCalls: { $sum: 1 } } },
            ]),
        ]);
        const providerStatus = aiService.getProviderStatus();

        res.json({
            success: true,
            data: {
                hubEnabled: aiConfig.features.hub,
                provider: aiConfig.primary.provider,
                providerStatus,
                providerConfigured: providerStatus.state !== 'not_configured',
                geminiConfigured: aiConfig.primary.provider === 'gemini'
                    && providerStatus.state !== 'not_configured',
                model: aiConfig.primary.model,
                costEstimateAvailable: aiService.isCostEstimateAvailable(
                    providerStatus.provider || aiConfig.primary.provider,
                    providerStatus.model || aiConfig.primary.model,
                ),
                features: aiConfig.features,
                quota: {
                    usedToday,
                    dailyLimit: aiConfig.limits.dailyLimitPerUser,
                    rateLimitPerMin: aiConfig.limits.rateLimitPerMin,
                    totalCostUsd: costAgg[0]?.totalCost || 0,
                    totalTokens: costAgg[0]?.totalTokens || 0,
                    totalCalls: costAgg[0]?.totalCalls || 0,
                },
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    List candidates for AI Resume Analyzer selector
// @route   GET /api/ai/candidates
// @access  Private (use_ai_hub)
exports.getCandidatesForAI = async (req, res) => {
    try {
        const candidates = await crmReadService.listCandidatesForAI(100, req.company);
        res.json({ success: true, data: candidates });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    List job requirements available to the AI Resume Tailoring Studio
// @route   GET /api/ai/resume-studio/requirements
// @access  Private (use_ai_hub)
exports.getRequirementsForResumeStudio = async (req, res) => {
    try {
        const requirements = await crmReadService.listRequirementsForAI(100, req.company);
        res.json({ success: true, data: requirements });
    } catch (error) {
        res.status(error.statusCode || 500).json({ success: false, error: error.message });
    }
};

// @desc    Get recent AI analysis history
// @route   GET /api/ai/history
// @access  Private (use_ai_hub)
exports.getAIHistory = async (req, res) => {
    try {
        const { feature } = req.query;
        const roleName = req.user.role?.name || req.user.role;
        const baseQuery = roleName === 'Admin' ? {} : { user: req.user._id };
        if (feature) baseQuery.feature = feature;
        const query = withCompany(baseQuery, req.company);

        const history = await AIAnalysisHistory.find(query)
            .populate('user', 'name email')
            .populate('candidate', 'fullName technology')
            .sort({ createdAt: -1 })
            .limit(20)
            .lean();

        res.json({ success: true, data: history });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Feature 1: AI Technology Finder
// @route   POST /api/ai/tech-finder
// @access  Private (use_ai_hub)
exports.runTechFinder = async (req, res) => {
    try {
        const { jdText } = req.body;
        const company = req.company || 'BNS';
        if (!jdText || String(jdText).trim().length < 20) {
            return res.status(400).json({ success: false, error: 'Please provide a job description of at least 20 characters.' });
        }

        const data = await aiService.analyzeTechnologyFromJD(jdText, { userId: req.user._id, company });
        await safeLogActivity(req.user._id, 'AI_TECH_FINDER', `Analyzed JD technologies (${company})`);
        res.json({ success: true, data });
    } catch (error) {
        return respondAIError(res, error);
    }
};

// @desc    Feature 2: AI JD Extractor
// @route   POST /api/ai/jd-extractor
// @access  Private (use_ai_hub)
exports.runJDExtractor = async (req, res) => {
    try {
        const { jdText } = req.body;
        const company = req.company || 'BNS';
        if (!jdText || String(jdText).trim().length < 20) {
            return res.status(400).json({ success: false, error: 'Please provide an unstructured job description of at least 20 characters.' });
        }

        const data = await aiService.extractJDDetails(jdText, { userId: req.user._id, company });
        await safeLogActivity(req.user._id, 'AI_JD_EXTRACTOR', `Extracted structured JD fields (${company})`);
        res.json({ success: true, data });
    } catch (error) {
        return respondAIError(res, error);
    }
};

// @desc    Feature 3: AI Resume Analyzer
// @route   POST /api/ai/resume-analyzer
// @access  Private (use_ai_hub)
exports.runResumeAnalyzer = async (req, res) => {
    try {
        const { jdText, resumeText, candidateId } = req.body;
        const company = req.company || 'BNS';
        if (!jdText || String(jdText).trim().length < 20) {
            return res.status(400).json({ success: false, error: 'Please provide a job description of at least 20 characters.' });
        }

        let resolvedResumeText = String(resumeText || '').trim();
        let candidateName = '';

        if (candidateId) {
            const { candidate, resumeText: extractedText } = await crmReadService.getCandidateWithResumeText(candidateId, company);
            if (!candidate) {
                return res.status(404).json({ success: false, error: 'Selected candidate not found.' });
            }
            candidateName = candidate.fullName;
            if (!resolvedResumeText) {
                if (extractedText) {
                    resolvedResumeText = extractedText;
                } else {
                    return res.status(400).json({
                        success: false,
                        error: `No readable PDF/TXT resume found for ${candidate.fullName}. Please paste the resume text below.`,
                    });
                }
            }
        }

        if (resolvedResumeText.length < 30) {
            return res.status(400).json({ success: false, error: 'Please select a candidate with a resume or paste resume text (min 30 characters).' });
        }

        const data = await aiService.analyzeResumeAgainstJD(
            { jdText, resumeText: resolvedResumeText, candidateId: candidateId || null, candidateName },
            { userId: req.user._id, company }
        );
        await safeLogActivity(req.user._id, 'AI_RESUME_ANALYZER', `Analyzed resume${candidateName ? ` for ${candidateName}` : ''}`);
        res.json({ success: true, data });
    } catch (error) {
        return respondAIError(res, error);
    }
};

// @desc    Analyze resume evidence against a job description without modifying CRM records
// @route   POST /api/ai/resume-studio/analyze
// @access  Private (use_ai_hub)
exports.runResumeStudioAnalysis = async (req, res) => {
    try {
        const input = await resumeStudioService.resolveResumeStudioInput(req, req.company || 'BNS');
        const data = await aiService.analyzeResumeForStudio(input, {
            userId: req.user._id,
            company: req.company || 'BNS',
        });

        await safeLogActivity(req.user._id, 'AI_RESUME_STUDIO_ANALYSIS', 'Completed analysis-only resume match review');
        res.json({ success: true, data });
    } catch (error) {
        return respondAIError(res, error);
    }
};

exports.runResumeStudioSuggestions = async (req, res) => {
    try {
        const company = req.company || 'BNS';
        const input = await resumeStudioService.resolveResumeStudioInput(req, company);
        const template = await resumePromptTemplateService.getTemplateForGeneration(req.body.templateId, company);
        const data = await aiService.generateResumeStudioSuggestions(input, {
            userId: req.user._id,
            company,
            template,
        });
        data.template = { id: template._id || null, name: template.name };

        await safeLogActivity(req.user._id, 'AI_RESUME_STUDIO_SUGGESTIONS', 'Generated review-only resume suggestions');
        res.json({ success: true, data });
    } catch (error) {
        return respondAIError(res, error);
    }
};

exports.recalculateResumeStudioMatch = async (req, res) => {
    try {
        const company = req.company || 'BNS';
        const input = await resumeStudioService.resolveResumeStudioInput(req, company);
        input.resumeText = resumeStudioService.applyApprovedSuggestions(
            input.resumeText,
            req.body.approvedSuggestions,
        );
        const data = await aiService.analyzeResumeForStudio(input, {
            userId: req.user._id,
            company,
        });

        await safeLogActivity(req.user._id, 'AI_RESUME_STUDIO_RECALCULATED', 'Recalculated resume match using recruiter-confirmed temporary suggestions');
        res.json({ success: true, data });
    } catch (error) {
        return respondAIError(res, error);
    }
};

exports.getResumeStudioTemplates = async (req, res) => {
    try {
        const data = await resumePromptTemplateService.listActiveTemplates(req.company || 'BNS');
        res.json({ success: true, data });
    } catch (error) {
        return respondAIError(res, error);
    }
};

exports.getManagedResumeStudioTemplates = async (req, res) => {
    try {
        const data = await resumePromptTemplateService.listManagedTemplates(req.company || 'BNS');
        res.json({ success: true, data });
    } catch (error) {
        return respondAIError(res, error);
    }
};

exports.createResumeStudioTemplate = async (req, res) => {
    try {
        const data = await resumePromptTemplateService.createTemplate({
            payload: req.body,
            company: req.company || 'BNS',
            userId: req.user._id,
        });
        await safeLogActivity(req.user._id, 'AI_RESUME_STUDIO_TEMPLATE_CREATED', 'Created a company prompt template');
        res.status(201).json({ success: true, data });
    } catch (error) {
        return respondAIError(res, error);
    }
};

exports.updateResumeStudioTemplate = async (req, res) => {
    try {
        const data = await resumePromptTemplateService.updateTemplate({
            templateId: req.params.templateId,
            payload: req.body,
            company: req.company || 'BNS',
            userId: req.user._id,
        });
        await safeLogActivity(req.user._id, 'AI_RESUME_STUDIO_TEMPLATE_UPDATED', 'Updated a company prompt template');
        res.json({ success: true, data });
    } catch (error) {
        return respondAIError(res, error);
    }
};

// @desc    Feature 4: Smart Candidate Search
// @route   POST /api/ai/smart-search
// @access  Private (use_ai_hub)
exports.runSmartCandidateSearch = async (req, res) => {
    try {
        const { query, technology, minExperience, location, availabilityStage } = req.body;
        const company = req.company || 'BNS';
        let parsedFilters = {
            technologies: technology ? [technology] : [],
            skills: [],
            minExperience: minExperience !== undefined && minExperience !== '' ? Number(minExperience) : null,
            maxExperience: null,
            location: location || '',
            availabilityStage: availabilityStage || '',
            keywords: [],
        };
        let modelUsed = 'structured-filter';
        let cached = false;

        if (query && String(query).trim().length > 0) {
            const parsed = await aiService.parseSmartSearchQuery(query, { userId: req.user._id, company });
            parsedFilters = {
                ...parsed.result,
                // Allow explicit UI overrides if provided
                ...(technology ? { technologies: [technology] } : {}),
                ...(minExperience !== undefined && minExperience !== '' ? { minExperience: Number(minExperience) } : {}),
                ...(location ? { location } : {}),
                ...(availabilityStage ? { availabilityStage } : {}),
            };
            modelUsed = parsed.modelUsed;
            cached = Boolean(parsed.cached);
        }

        const candidates = await crmReadService.executeStructuredCandidateSearch(parsedFilters, company);
        await safeLogActivity(req.user._id, 'AI_SMART_SEARCH', `Searched candidates: "${String(query || technology || 'filters').slice(0, 60)}"`);

        res.json({
            success: true,
            data: {
                parsedFilters,
                candidates,
                total: candidates.length,
                modelUsed,
                cached,
            },
        });
    } catch (error) {
        return respondAIError(res, error);
    }
};


// @desc    Feature 3 (Roadmap): AI JD-to-Candidate Matching
// @route   POST /api/ai/match-jd-candidates
// @access  Private (use_ai_hub)
exports.matchJDCandidates = async (req, res) => {
    try {
        const { requirementId, jdText = '', mandatorySkills = [] } = req.body;
        let targetTitle = 'Custom JD';
        let targetSkills = Array.isArray(mandatorySkills)
            ? mandatorySkills
            : String(mandatorySkills || '').split(',').map((s) => s.trim()).filter(Boolean);
        let targetLocation = '';
        let requirement = null;

        if (requirementId) {
            requirement = await JobRequirement.findOne(withCompany({ _id: requirementId }, req.company)).lean();
            if (!requirement) {
                return res.status(404).json({ success: false, error: 'Job requirement not found.' });
            }
            targetTitle = requirement.jobTitle;
            targetSkills = [
                ...(requirement.mandatorySkills || []),
                ...(requirement.preferredSkills || []),
            ];
            targetLocation = requirement.location || '';
        }

        const searchText = `${targetTitle} ${jdText} ${targetSkills.join(' ')}`.toLowerCase();
        const candidates = await Candidate.find(withCompany({}, req.company))
            .select('fullName email technology experience location phoneNumber resumeUrl')
            .lean();

        const ranked = candidates
            .map((c) => {
                const candTech = (c.technology || '').toLowerCase();
                const candLoc = (c.location || '').toLowerCase();
                const matchedSkills = [];
                const missingSkills = [];

                targetSkills.forEach((skill) => {
                    const s = skill.toLowerCase();
                    if (candTech.includes(s) || s.includes(candTech)) {
                        matchedSkills.push(skill);
                    } else {
                        missingSkills.push(skill);
                    }
                });

                let score = 0;
                if (targetSkills.length > 0) {
                    score = Math.round((matchedSkills.length / targetSkills.length) * 70);
                } else if (candTech && searchText.includes(candTech)) {
                    score = 65;
                    matchedSkills.push(c.technology);
                }

                // Experience & location bonus
                if ((c.experience || 0) >= 3) score += 15;
                else if ((c.experience || 0) >= 1) score += 8;

                if (targetLocation && candLoc && candLoc.includes(targetLocation.toLowerCase())) {
                    score += 15;
                } else {
                    score += 5;
                }

                score = Math.min(100, score);

                return {
                    candidate: c,
                    score,
                    matchedSkills,
                    missingSkills,
                    reason: matchedSkills.length > 0
                        ? `Matched ${matchedSkills.join(', ')} (${c.experience || 0} yrs exp)`
                        : `${c.technology} (${c.experience || 0} yrs exp)`,
                };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, 15);

        await safeLogActivity(req.user._id, 'AI_JD_CANDIDATE_MATCH', `Matched candidates for ${targetTitle}`);

        res.json({
            success: true,
            data: {
                requirement,
                targetTitle,
                targetSkills,
                matches: ranked,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
