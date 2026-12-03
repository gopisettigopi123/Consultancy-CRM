const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { requirePermission, requireFeatureFlag, aiRateAndQuotaGuard } = require('../middlewares/aiGuardMiddleware');
const { validateBody, validateObjectIdParams } = require('../middlewares/validationMiddleware');
const resumeStudioUpload = require('../middlewares/resumeStudioUploadMiddleware');
const {
    getAIStatus,
    getCandidatesForAI,
    getRequirementsForResumeStudio,
    getResumeStudioTemplates,
    getManagedResumeStudioTemplates,
    createResumeStudioTemplate,
    updateResumeStudioTemplate,
    getAIHistory,
    runTechFinder,
    runJDExtractor,
    runResumeAnalyzer,
    runResumeStudioAnalysis,
    runResumeStudioSuggestions,
    recalculateResumeStudioMatch,
    runSmartCandidateSearch,
    matchJDCandidates,
} = require('../controllers/aiController');

const AI_ACCESS = ['use_ai_hub', 'manage_automations'];

router.use(protect);
router.use(requirePermission(...AI_ACCESS));

router.get('/status', getAIStatus);
router.get('/candidates', getCandidatesForAI);
router.get('/resume-studio/requirements', requireFeatureFlag('resume_analyzer'), getRequirementsForResumeStudio);
router.get('/resume-studio/templates', requireFeatureFlag('resume_analyzer'), getResumeStudioTemplates);
router.get('/resume-studio/templates/manage', requireFeatureFlag('resume_analyzer'), requirePermission('manage_automations'), getManagedResumeStudioTemplates);
router.post('/resume-studio/templates', requireFeatureFlag('resume_analyzer'), requirePermission('manage_automations'), validateBody({
    allowed: [
        'name',
        'description',
        'professionalSummaryPoints',
        'responsibilitiesPerClient',
        'minimumWordsPerResponsibility',
        'humanProfessionalLanguage',
        'currentProjectPresentTense',
        'previousProjectPastTense',
        'preserveOriginalFormatting',
        'customInstructions',
        'sections',
        'isActive',
    ],
    required: ['name'],
    numbers: ['professionalSummaryPoints', 'responsibilitiesPerClient', 'minimumWordsPerResponsibility'],
    booleans: ['humanProfessionalLanguage', 'currentProjectPresentTense', 'previousProjectPastTense', 'preserveOriginalFormatting', 'isActive'],
}), createResumeStudioTemplate);
router.patch('/resume-studio/templates/:templateId', requireFeatureFlag('resume_analyzer'), requirePermission('manage_automations'), validateObjectIdParams('templateId'), validateBody({
    allowed: [
        'name',
        'description',
        'professionalSummaryPoints',
        'responsibilitiesPerClient',
        'minimumWordsPerResponsibility',
        'humanProfessionalLanguage',
        'currentProjectPresentTense',
        'previousProjectPastTense',
        'preserveOriginalFormatting',
        'customInstructions',
        'sections',
        'isActive',
    ],
    numbers: ['professionalSummaryPoints', 'responsibilitiesPerClient', 'minimumWordsPerResponsibility'],
    booleans: ['humanProfessionalLanguage', 'currentProjectPresentTense', 'previousProjectPastTense', 'preserveOriginalFormatting', 'isActive'],
}), updateResumeStudioTemplate);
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
router.post('/resume-studio/suggestions', requireFeatureFlag('resume_analyzer'), aiRateAndQuotaGuard, resumeStudioUpload, validateBody({
    allowed: ['jdText', 'resumeText', 'candidateId', 'requirementId', 'templateId'],
    objectIds: ['candidateId', 'requirementId', 'templateId'],
}), runResumeStudioSuggestions);
router.post('/resume-studio/recalculate', requireFeatureFlag('resume_analyzer'), aiRateAndQuotaGuard, resumeStudioUpload, validateBody({
    allowed: ['jdText', 'resumeText', 'candidateId', 'requirementId', 'approvedSuggestions'],
    required: ['approvedSuggestions'],
    objectIds: ['candidateId', 'requirementId'],
}), recalculateResumeStudioMatch);
router.post('/smart-search', requireFeatureFlag('smart_search'), aiRateAndQuotaGuard, validateBody({
    allowed: ['query', 'technology', 'minExperience', 'location', 'availabilityStage', 'company'],
    numbers: ['minExperience'],
}), runSmartCandidateSearch);
router.post('/match-jd-candidates', requireFeatureFlag('smart_search'), aiRateAndQuotaGuard, validateBody({
    allowed: ['requirementId', 'jdText', 'mandatorySkills', 'company'],
    objectIds: ['requirementId'],
}), matchJDCandidates);

module.exports = router;
