const aiConfig = require('../config/aiConfig');
const aiService = require('../services/aiService');
const crmReadService = require('../services/crmReadService');
const AIAnalysisHistory = require('../models/AIAnalysisHistory');
const AIUsage = require('../models/AIUsage');
const ActivityLog = require('../models/ActivityLog');

const getTodayKey = () => new Date().toISOString().slice(0, 10);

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
        const [usedToday, costAgg] = await Promise.all([
            AIUsage.countDocuments({ user: req.user._id, dateKey: todayKey, cached: false, success: true }),
            AIUsage.aggregate([
                { $match: { user: req.user._id } },
                { $group: { _id: null, totalCost: { $sum: '$estimatedCostUsd' }, totalTokens: { $sum: '$totalTokens' }, totalCalls: { $sum: 1 } } },
            ]),
        ]);

        res.json({
            success: true,
            data: {
                hubEnabled: aiConfig.features.hub,
                geminiConfigured: Boolean(process.env.GEMINI_API_KEY || aiConfig.gemini.apiKey),
                model: process.env.GEMINI_MODEL || aiConfig.gemini.model,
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
        const candidates = await crmReadService.listCandidatesForAI(100);
        res.json({ success: true, data: candidates });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get recent AI analysis history
// @route   GET /api/ai/history
// @access  Private (use_ai_hub)
exports.getAIHistory = async (req, res) => {
    try {
        const { feature } = req.query;
        const roleName = req.user.role?.name || req.user.role;
        const query = roleName === 'Admin' ? {} : { user: req.user._id };
        if (feature) query.feature = feature;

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
        const { jdText, company = 'BNS' } = req.body;
        if (!jdText || String(jdText).trim().length < 20) {
            return res.status(400).json({ success: false, error: 'Please provide a job description of at least 20 characters.' });
        }

        const data = await aiService.analyzeTechnologyFromJD(jdText, { userId: req.user._id, company });
        await safeLogActivity(req.user._id, 'AI_TECH_FINDER', `Analyzed JD technologies (${company})`);
        res.json({ success: true, data });
    } catch (error) {
        res.status(error.statusCode || 500).json({ success: false, error: error.message });
    }
};

// @desc    Feature 2: AI JD Extractor
// @route   POST /api/ai/jd-extractor
// @access  Private (use_ai_hub)
exports.runJDExtractor = async (req, res) => {
    try {
        const { jdText, company = 'BNS' } = req.body;
        if (!jdText || String(jdText).trim().length < 20) {
            return res.status(400).json({ success: false, error: 'Please provide an unstructured job description of at least 20 characters.' });
        }

        const data = await aiService.extractJDDetails(jdText, { userId: req.user._id, company });
        await safeLogActivity(req.user._id, 'AI_JD_EXTRACTOR', `Extracted structured JD fields (${company})`);
        res.json({ success: true, data });
    } catch (error) {
        res.status(error.statusCode || 500).json({ success: false, error: error.message });
    }
};

// @desc    Feature 3: AI Resume Analyzer
// @route   POST /api/ai/resume-analyzer
// @access  Private (use_ai_hub)
exports.runResumeAnalyzer = async (req, res) => {
    try {
        const { jdText, resumeText, candidateId, company = 'BNS' } = req.body;
        if (!jdText || String(jdText).trim().length < 20) {
            return res.status(400).json({ success: false, error: 'Please provide a job description of at least 20 characters.' });
        }

        let resolvedResumeText = String(resumeText || '').trim();
        let candidateName = '';

        if (candidateId) {
            const { candidate, resumeText: extractedText } = await crmReadService.getCandidateWithResumeText(candidateId);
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
        res.status(error.statusCode || 500).json({ success: false, error: error.message });
    }
};

// @desc    Feature 4: Smart Candidate Search
// @route   POST /api/ai/smart-search
// @access  Private (use_ai_hub)
exports.runSmartCandidateSearch = async (req, res) => {
    try {
        const { query, technology, minExperience, location, availabilityStage, company = 'BNS' } = req.body;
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

        const candidates = await crmReadService.executeStructuredCandidateSearch(parsedFilters);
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
        res.status(error.statusCode || 500).json({ success: false, error: error.message });
    }
};
