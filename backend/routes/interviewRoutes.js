const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middlewares/authMiddleware');
const {
    getInterviews,
    createInterview,
    updateInterview,
    deleteInterview,
} = require('../controllers/interviewController');

router.use(protect);
router.use(authorize('Admin', 'Admin Team', 'Marketing Team', 'Training Team'));

router.route('/').get(getInterviews).post(createInterview);
router.route('/:id').put(updateInterview).delete(deleteInterview);

module.exports = router;
