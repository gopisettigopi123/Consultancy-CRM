const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { validateObjectIdParams, validateBody, validateQuery } = require('../middlewares/validationMiddleware');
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

router.route('/')
    .get(validateQuery({ allowed: ['status', 'search', 'company', 'page', 'limit'] }), getRequirements)
    .post(validateBody({
        allowed: ['jobTitle', 'clientName', 'vendor', 'vendorName', 'company', 'experienceRequired', 'location', 'workArrangement', 'employmentType', 'rate', 'duration', 'mandatorySkills', 'preferredSkills', 'description', 'status', 'priority'],
        required: ['jobTitle', 'clientName'],
        objectIds: ['vendor'],
        enums: {
            workArrangement: ['Remote', 'Hybrid', 'Onsite', 'Not specified'],
            employmentType: ['C2C', 'W2', 'Full-Time', 'Contract', 'Not specified'],
            status: ['Open', 'In Progress', 'Filled', 'Closed', 'On Hold'],
            priority: ['High', 'Medium', 'Low'],
        },
    }), createRequirement);
router.route('/:id')
    .put(validateObjectIdParams('id'), validateBody({
        allowed: ['jobTitle', 'clientName', 'vendor', 'vendorName', 'company', 'experienceRequired', 'location', 'workArrangement', 'employmentType', 'rate', 'duration', 'mandatorySkills', 'preferredSkills', 'description', 'status', 'priority'],
        objectIds: ['vendor'],
        enums: {
            workArrangement: ['Remote', 'Hybrid', 'Onsite', 'Not specified'],
            employmentType: ['C2C', 'W2', 'Full-Time', 'Contract', 'Not specified'],
            status: ['Open', 'In Progress', 'Filled', 'Closed', 'On Hold'],
            priority: ['High', 'Medium', 'Low'],
        },
    }), updateRequirement)
    .delete(validateObjectIdParams('id'), deleteRequirement);

module.exports = router;
