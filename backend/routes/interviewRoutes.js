const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { validateObjectIdParams, validateBody, validateQuery } = require('../middlewares/validationMiddleware');
const {
    getInterviews,
    createInterview,
    updateInterview,
    deleteInterview,
} = require('../controllers/interviewController');

router.use(protect);
router.use(allowAccess({
    roles: ['Admin Team', 'Marketing Team', 'Training Team'],
    permissions: ['view_submissions', 'manage_submissions', 'view_training', 'manage_training'],
}));

router.route('/')
    .get(validateQuery({ allowed: ['status', 'company', 'page', 'limit'] }), getInterviews)
    .post(validateBody({
        allowed: ['candidate', 'candidateName', 'clientName', 'round', 'interviewDate', 'timezone', 'meetingLink', 'interviewer', 'status', 'feedback', 'company'],
        required: ['candidateName', 'clientName', 'interviewDate'],
        objectIds: ['candidate'],
        enums: {
            round: ['Screening', 'Technical', 'Final', 'Mock'],
            status: ['Scheduled', 'Completed', 'Rescheduled', 'Cancelled'],
        },
    }), createInterview);
router.route('/:id')
    .put(validateObjectIdParams('id'), validateBody({
        allowed: ['candidate', 'candidateName', 'clientName', 'round', 'interviewDate', 'timezone', 'meetingLink', 'interviewer', 'status', 'feedback', 'company'],
        objectIds: ['candidate'],
        enums: {
            round: ['Screening', 'Technical', 'Final', 'Mock'],
            status: ['Scheduled', 'Completed', 'Rescheduled', 'Cancelled'],
        },
    }), updateInterview)
    .delete(validateObjectIdParams('id'), deleteInterview);

module.exports = router;
