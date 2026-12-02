const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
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
    .post(protect, manageMarketing, createMarketing);

router.get('/candidate/:candidateId', protect, viewMarketing, getMarketingByCandidate);
router.put('/:id', protect, manageMarketing, updateMarketing);

module.exports = router;
