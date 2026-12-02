const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { validateObjectIdParams, validateBody } = require('../middlewares/validationMiddleware');
const { getAllMarketing, getMarketingByCandidate, createMarketing, updateMarketing } = require('../controllers/marketingController');

const viewMarketing = allowAccess({
    roles: ['Admin Team', 'Marketing Team'],
    permissions: ['view_marketing', 'manage_marketing'],
});
const manageMarketing = allowAccess({
    roles: ['Admin Team', 'Marketing Team'],
    permissions: ['manage_marketing'],
});

router.route('/')
    .get(protect, viewMarketing, getAllMarketing)
    .post(protect, manageMarketing, validateBody({
        allowed: ['candidate', 'marketingStartDate', 'marketingEmailId', 'vendorSubmissionCount', 'dailySubmissionTracker', 'notes', 'company'],
        required: ['candidate', 'marketingEmailId'],
        numbers: ['vendorSubmissionCount'],
        objectIds: ['candidate'],
    }), createMarketing);

router.get('/candidate/:candidateId', protect, viewMarketing, validateObjectIdParams('candidateId'), getMarketingByCandidate);
router.put('/:id', protect, manageMarketing, validateObjectIdParams('id'), validateBody({
    allowed: ['candidate', 'marketingStartDate', 'marketingEmailId', 'vendorSubmissionCount', 'dailySubmissionTracker', 'notes', 'company'],
    numbers: ['vendorSubmissionCount'],
    objectIds: ['candidate'],
}), updateMarketing);

module.exports = router;
