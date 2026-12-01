const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { requirePermission, requireFeatureFlag, aiRateAndQuotaGuard } = require('../middlewares/aiGuardMiddleware');
const {
    getAIStatus,
    getCandidatesForAI,
    getAIHistory,
    runTechFinder,
    runJDExtractor,
    runResumeAnalyzer,
    runSmartCandidateSearch,
    matchJDCandidates,
} = require('../controllers/aiController');

const AI_ACCESS = ['use_ai_hub', 'manage_automations'];

router.use(protect);
router.use(requirePermission(...AI_ACCESS));

router.get('/status', getAIStatus);
router.get('/candidates', getCandidatesForAI);
router.get('/history', getAIHistory);

router.post('/tech-finder', requireFeatureFlag('tech_finder'), aiRateAndQuotaGuard, runTechFinder);
router.post('/jd-extractor', requireFeatureFlag('jd_extractor'), aiRateAndQuotaGuard, runJDExtractor);
router.post('/resume-analyzer', requireFeatureFlag('resume_analyzer'), aiRateAndQuotaGuard, runResumeAnalyzer);
router.post('/smart-search', requireFeatureFlag('smart_search'), aiRateAndQuotaGuard, runSmartCandidateSearch);
router.post('/match-jd-candidates', matchJDCandidates);

module.exports = router;
