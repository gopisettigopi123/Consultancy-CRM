const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const {
    getRequirements,
    createRequirement,
    updateRequirement,
    deleteRequirement,
} = require('../controllers/jobRequirementController');

router.use(protect);
router.use(allowAccess({
    roles: ['Admin Team', 'Marketing Team'],
    permissions: ['view_marketing', 'manage_marketing', 'view_submissions', 'manage_submissions'],
}));

router.route('/').get(getRequirements).post(createRequirement);
router.route('/:id').put(updateRequirement).delete(deleteRequirement);

module.exports = router;
