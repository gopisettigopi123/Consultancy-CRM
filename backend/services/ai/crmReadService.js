const fs = require('fs');
const path = require('path');
const storageService = require('../core/storageService');
const documentTextService = require('../core/documentTextService');
const Candidate = require('../../models/Candidate');
const { withCompany } = require('../../utils/companyScope');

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
