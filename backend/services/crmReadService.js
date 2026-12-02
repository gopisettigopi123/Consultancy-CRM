const fs = require('fs');
const path = require('path');
const storageService = require('./storageService');
const documentTextService = require('./documentTextService');
const Candidate = require('../models/Candidate');
const JobRequirement = require('../models/JobRequirement');
const Training = require('../models/Training');
const MockInterview = require('../models/MockInterview');
const Marketing = require('../models/Marketing');
const Submission = require('../models/Submission');
const { withCompany } = require('../utils/companyScope');

const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Safely extracts text from a candidate's uploaded PDF, DOCX, or TXT resume.
 * Strictly prevents path traversal outside backend/uploads/.
 */
const readResumeFileText = async (resumeUrl) => {
    if (!resumeUrl || typeof resumeUrl !== 'string') return '';

    const fullPath = storageService.getResumePath(resumeUrl);
    const safeFileName = path.basename(fullPath);

    if (!fs.existsSync(fullPath)) {
        return '';
    }

    const ext = path.extname(safeFileName).toLowerCase();
    if (['.pdf', '.docx'].includes(ext)) {
        return documentTextService.extractDocumentText(await fs.promises.readFile(fullPath), ext);
    }
    if (['.txt', '.md', '.csv'].includes(ext)) return (await fs.promises.readFile(fullPath, 'utf8')).trim();
    return '';
};

/**
 * Fetches a candidate record and extracts their stored resume text if available.
 */
exports.getCandidateWithResumeText = async (candidateId, company, { includeResumeText = true } = {}) => {
    const candidate = await Candidate.findOne(withCompany({ _id: candidateId }, company)).lean();
    if (!candidate) {
        return { candidate: null, resumeText: '' };
    }

    let resumeText = '';
    if (includeResumeText && candidate.resumeUrl) {
        try {
            resumeText = await readResumeFileText(candidate.resumeUrl);
        } catch (err) {
            console.error('Failed to read candidate resume:', err.message);
        }
    }

    return { candidate, resumeText };
};

/**
 * Returns lightweight candidate options for AI resume analysis.
 */
exports.listCandidatesForAI = async (limit = 100, company) => {
    return Candidate.find(withCompany({}, company))
        .select('fullName technology experience resumeUrl')
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
};

exports.listRequirementsForAI = async (limit = 100, company) => {
    return JobRequirement.find(withCompany({}, company))
        .select('jobTitle clientName experienceRequired location mandatorySkills preferredSkills description status')
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean();
};

/**
 * Executes a safe, structured candidate search using validated filter fields.
 * AI never generates raw MongoDB queries.
 */
exports.executeStructuredCandidateSearch = async (filters = {}, company) => {
    const query = {};
    const andClauses = [];

    const techTerms = [
        ...(Array.isArray(filters.technologies) ? filters.technologies : []),
        ...(Array.isArray(filters.skills) ? filters.skills : []),
    ]
        .map((t) => String(t).trim())
        .filter(Boolean);

    if (techTerms.length > 0) {
        andClauses.push({
            $or: techTerms.map((term) => ({
                technology: { $regex: escapeRegex(term), $options: 'i' },
            })),
        });
    }

    if (typeof filters.minExperience === 'number' && Number.isFinite(filters.minExperience)) {
        andClauses.push({ experience: { $gte: filters.minExperience } });
    }
    if (typeof filters.maxExperience === 'number' && Number.isFinite(filters.maxExperience) && filters.maxExperience > 0) {
        andClauses.push({ experience: { $lte: filters.maxExperience } });
    }

    if (filters.location && String(filters.location).trim()) {
        andClauses.push({
            location: { $regex: escapeRegex(String(filters.location).trim()), $options: 'i' },
        });
    }

    if (Array.isArray(filters.keywords) && filters.keywords.length > 0 && techTerms.length === 0) {
        const kwClauses = filters.keywords
            .map((k) => String(k).trim())
            .filter(Boolean)
            .flatMap((kw) => {
                const rx = { $regex: escapeRegex(kw), $options: 'i' };
                return [{ fullName: rx }, { technology: rx }, { location: rx }];
            });
        if (kwClauses.length > 0) {
            andClauses.push({ $or: kwClauses });
        }
    }

    if (andClauses.length > 0) {
        query.$and = andClauses;
    }

    const candidates = await Candidate.find(withCompany(query, company))
        .select('fullName email phoneNumber technology experience location resumeUrl createdAt')
        .sort({ experience: -1, createdAt: -1 })
        .limit(30)
        .lean();

    if (candidates.length === 0) return [];

    const candidateIds = candidates.map((c) => c._id);

    const [trainings, mocks, marketings, submissions] = await Promise.all([
        Training.find(withCompany({ candidate: { $in: candidateIds } }, company)).select('candidate batchName finalMock mockGiven').lean(),
        MockInterview.find(withCompany({ candidate: { $in: candidateIds } }, company)).select('candidate mockType status score').lean(),
        Marketing.find(withCompany({ candidate: { $in: candidateIds } }, company)).select('candidate marketingStartDate vendorSubmissionCount').lean(),
        Submission.find(withCompany({ candidate: { $in: candidateIds } }, company)).select('candidate status clientName').lean(),
    ]);

    const trainingMap = new Map(trainings.map((t) => [String(t.candidate), t]));
    const marketingMap = new Map(marketings.map((m) => [String(m.candidate), m]));
    const mocksByCand = new Map();
    mocks.forEach((m) => {
        const k = String(m.candidate);
        if (!mocksByCand.has(k)) mocksByCand.set(k, []);
        mocksByCand.get(k).push(m);
    });
    const subsByCand = new Map();
    submissions.forEach((s) => {
        const k = String(s.candidate);
        if (!subsByCand.has(k)) subsByCand.set(k, []);
        subsByCand.get(k).push(s);
    });

    let enriched = candidates.map((c) => {
        const id = String(c._id);
        const tr = trainingMap.get(id);
        const mk = marketingMap.get(id);
        const candMocks = mocksByCand.get(id) || [];
        const candSubs = subsByCand.get(id) || [];

        let stage = 'Onboarding';
        if (candSubs.some((s) => s.status === 'Selected')) stage = 'Placed / Selected';
        else if (candSubs.some((s) => s.status === 'Interview Scheduled')) stage = 'Interviewing';
        else if (mk) stage = 'Active Marketing';
        else if (candMocks.length > 0) stage = 'Mock Interview';
        else if (tr) stage = 'In Training';

        return {
            ...c,
            stage,
            inTraining: Boolean(tr),
            inMarketing: Boolean(mk),
            marketingSubmissions: mk?.vendorSubmissionCount || 0,
            mockCount: candMocks.length,
            submissionCount: candSubs.length,
        };
    });

    if (filters.availabilityStage) {
        const wanted = String(filters.availabilityStage).toLowerCase();
        const filteredByStage = enriched.filter((c) => c.stage.toLowerCase().includes(wanted));
        if (filteredByStage.length > 0) {
            enriched = filteredByStage;
        }
    }

    return enriched;
};
