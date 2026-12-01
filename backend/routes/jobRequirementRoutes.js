const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middlewares/authMiddleware');
const {
    getRequirements,
    createRequirement,
    updateRequirement,
    deleteRequirement,
} = require('../controllers/jobRequirementController');

router.use(protect);
router.use(authorize('Admin', 'Admin Team', 'Marketing Team'));

router.route('/').get(getRequirements).post(createRequirement);
router.route('/:id').put(updateRequirement).delete(deleteRequirement);

module.exports = router;
