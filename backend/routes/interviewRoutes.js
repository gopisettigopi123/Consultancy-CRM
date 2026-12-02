const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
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

router.route('/').get(getInterviews).post(createInterview);
router.route('/:id').put(updateInterview).delete(deleteInterview);

module.exports = router;
