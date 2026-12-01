const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middlewares/authMiddleware');
const { getAllSubmissions, createSubmission, updateSubmission, getSubmissionsByCandidate, checkDuplicateSubmission } = require('../controllers/submissionController');

router.get('/check-duplicate', protect, authorize('Admin', 'Marketing Team'), checkDuplicateSubmission);

router.route('/')
    .get(protect, authorize('Admin', 'Marketing Team'), getAllSubmissions)
    .post(protect, authorize('Admin', 'Marketing Team'), createSubmission);

router.get('/candidate/:candidateId', protect, getSubmissionsByCandidate);
router.put('/:id', protect, authorize('Admin', 'Marketing Team'), updateSubmission);

module.exports = router;

