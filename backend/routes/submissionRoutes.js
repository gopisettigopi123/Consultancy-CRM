const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const {
    getAllSubmissions, createSubmission, updateSubmission,
    getSubmissionsByCandidate, checkDuplicateSubmission,
} = require('../controllers/submissionController');

const viewSubmissions = allowAccess({
    roles: ['Admin Team', 'Marketing Team'],
    permissions: ['view_submissions', 'manage_submissions'],
});
const manageSubmissions = allowAccess({
    roles: ['Admin Team', 'Marketing Team'],
    permissions: ['manage_submissions'],
});

router.get('/check-duplicate', protect, viewSubmissions, checkDuplicateSubmission);
router.route('/')
    .get(protect, viewSubmissions, getAllSubmissions)
    .post(protect, manageSubmissions, createSubmission);

router.get('/candidate/:candidateId', protect, getSubmissionsByCandidate);
router.put('/:id', protect, manageSubmissions, updateSubmission);

module.exports = router;
