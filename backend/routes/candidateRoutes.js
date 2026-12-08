const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { resumeUpload } = require('../middlewares/uploadMiddleware');
const { validateObjectIdParams, validateBody, validateQuery } = require('../middlewares/validationMiddleware');
const {
    getCandidates, getCandidate, downloadCandidateResume, createCandidate,
    updateCandidate, deleteCandidate, exportCandidates,
} = require('../controllers/candidateController');

const viewCandidates = allowAccess({
    roles: ['Admin Team', 'Marketing Team', 'HR Team'],
    permissions: ['view_candidates', 'manage_candidates'],
});
const manageCandidates = allowAccess({
    roles: ['Admin Team', 'Marketing Team', 'HR Team'],
    permissions: ['manage_candidates', 'view_candidates'],
});
const adminOnly = allowAccess({});

router.get('/export', protect, viewCandidates, exportCandidates);
router.route('/')
    .get(protect, viewCandidates, validateQuery({
        allowed: ['search', 'technology', 'location', 'status', 'page', 'limit'],
        maxLimit: 500,
    }), getCandidates)
    .post(protect, manageCandidates, resumeUpload, validateBody({
        allowed: ['fullName', 'email', 'phoneNumber', 'technology', 'experience', 'linkedinProfile', 'location', 'drivingLicense', 'whatsappNumber', 'company'],
        required: ['fullName', 'email', 'phoneNumber', 'technology', 'experience'],
        numbers: ['experience'],
    }), createCandidate);

router.route('/:id')
    .get(protect, viewCandidates, validateObjectIdParams('id'), getCandidate)
    .put(protect, manageCandidates, validateObjectIdParams('id'), resumeUpload, validateBody({
        allowed: ['fullName', 'email', 'phoneNumber', 'technology', 'experience', 'linkedinProfile', 'location', 'drivingLicense', 'whatsappNumber', 'company'],
        numbers: ['experience'],
    }), updateCandidate)
    .delete(protect, adminOnly, validateObjectIdParams('id'), deleteCandidate);

router.get('/:id/resume', protect, viewCandidates, validateObjectIdParams('id'), downloadCandidateResume);

module.exports = router;
