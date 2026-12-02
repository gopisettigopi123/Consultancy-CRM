const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { resumeUpload } = require('../middlewares/uploadMiddleware');
const {
    getCandidates, getCandidate, createCandidate,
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
    .get(protect, getCandidates)
    .post(protect, manageCandidates, resumeUpload, createCandidate);

router.route('/:id')
    .get(protect, getCandidate)
    .put(protect, manageCandidates, resumeUpload, updateCandidate)
    .delete(protect, adminOnly, deleteCandidate);

module.exports = router;
