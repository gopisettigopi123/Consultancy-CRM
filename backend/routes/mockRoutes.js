const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { getAllMocks, getMocksByCandidate, createMock, updateMock } = require('../controllers/mockController');

const viewMocks = allowAccess({
    roles: ['Admin Team', 'Training Team'],
    permissions: ['view_mocks', 'manage_mocks'],
});
const manageMocks = allowAccess({
    roles: ['Admin Team', 'Training Team'],
    permissions: ['manage_mocks'],
});

router.route('/')
    .get(protect, viewMocks, getAllMocks)
    .post(protect, manageMocks, createMock);

router.get('/candidate/:candidateId', protect, viewMocks, getMocksByCandidate);
router.put('/:id', protect, manageMocks, updateMock);

module.exports = router;
