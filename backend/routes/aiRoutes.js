const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { requirePermission, requireFeatureFlag, aiRateAndQuotaGuard } = require('../middlewares/aiGuardMiddleware');
const { validateBody } = require('../middlewares/validationMiddleware');
const resumeStudioUpload = require('../middlewares/resumeStudioUploadMiddleware');
const {
    getAIStatus,
    getCandidatesForAI,
    getRequirementsForResumeStudio,
    getAIHistory,
    runTechFinder,
    runJDExtractor,
    runResumeAnalyzer,
    runResumeStudioAnalysis,
    runSmartCandidateSearch,
    matchJDCandidates,
} = require('../controllers/aiController');

const AI_ACCESS = ['use_ai_hub', 'manage_automations'];

router.use(protect);
router.use(requirePermission(...AI_ACCESS));

router.get('/status', getAIStatus);
router.get('/candidates', getCandidatesForAI);
router.get('/resume-studio/requirements', requireFeatureFlag('resume_analyzer'), getRequirementsForResumeStudio);
router.get('/history', getAIHistory);

router.post('/tech-finder', requireFeatureFlag('tech_finder'), aiRateAndQuotaGuard, validateBody({
    allowed: ['jdText', 'company'],
    required: ['jdText'],
}), runTechFinder);
router.post('/jd-extractor', requireFeatureFlag('jd_extractor'), aiRateAndQuotaGuard, validateBody({
    allowed: ['jdText', 'company'],
    required: ['jdText'],
}), runJDExtractor);
router.post('/resume-analyzer', requireFeatureFlag('resume_analyzer'), aiRateAndQuotaGuard, validateBody({
    allowed: ['jdText', 'resumeText', 'candidateId', 'company'],
    required: ['jdText'],
    objectIds: ['candidateId'],
}), runResumeAnalyzer);
router.post('/resume-studio/analyze', requireFeatureFlag('resume_analyzer'), aiRateAndQuotaGuard, resumeStudioUpload, validateBody({
    allowed: ['jdText', 'resumeText', 'candidateId', 'requirementId'],
    objectIds: ['candidateId', 'requirementId'],
}), runResumeStudioAnalysis);
router.post('/smart-search', requireFeatureFlag('smart_search'), aiRateAndQuotaGuard, validateBody({
    allowed: ['query', 'technology', 'minExperience', 'location', 'availabilityStage', 'company'],
    numbers: ['minExperience'],
}), runSmartCandidateSearch);
router.post('/match-jd-candidates', requireFeatureFlag('smart_search'), aiRateAndQuotaGuard, validateBody({
    allowed: ['requirementId', 'jdText', 'mandatorySkills', 'company'],
    objectIds: ['requirementId'],
}), matchJDCandidates);

module.exports = router;
