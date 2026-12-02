const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { validateObjectIdParams, validateObjectIdsInQuery, validateBody, validateQuery } = require('../middlewares/validationMiddleware');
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

router.get('/check-duplicate', protect, viewSubmissions, validateQuery({
    allowed: ['candidate', 'vendor', 'clientName'],
}), validateObjectIdsInQuery('candidate', 'vendor'), checkDuplicateSubmission);
router.route('/')
    .get(protect, viewSubmissions, validateQuery({ allowed: ['status', 'page', 'limit'] }), getAllSubmissions)
    .post(protect, manageSubmissions, validateBody({
        allowed: ['candidate', 'vendor', 'clientName', 'submissionDate', 'rate', 'status', 'company', 'forceCreate'],
        required: ['candidate', 'vendor', 'clientName'],
        numbers: ['rate'],
        objectIds: ['candidate', 'vendor'],
        enums: { status: ['Submitted', 'Interview Scheduled', 'Rejected', 'Selected'] },
        booleans: ['forceCreate'],
    }), createSubmission);

router.get('/candidate/:candidateId', protect, viewSubmissions, validateObjectIdParams('candidateId'), getSubmissionsByCandidate);
router.put('/:id', protect, manageSubmissions, validateObjectIdParams('id'), validateBody({
    allowed: ['candidate', 'vendor', 'clientName', 'submissionDate', 'rate', 'status', 'company'],
    numbers: ['rate'],
    objectIds: ['candidate', 'vendor'],
    enums: { status: ['Submitted', 'Interview Scheduled', 'Rejected', 'Selected'] },
}), updateSubmission);

module.exports = router;
