const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { validateObjectIdParams, validateBody } = require('../middlewares/validationMiddleware');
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
    .post(protect, manageMocks, validateBody({
        allowed: ['candidate', 'mockType', 'score', 'feedback', 'date', 'status', 'company'],
        required: ['candidate', 'mockType', 'feedback'],
        numbers: ['score'],
        objectIds: ['candidate'],
        enums: { mockType: ['Technical', 'Final'], status: ['Pass', 'Fail'] },
    }), createMock);

router.get('/candidate/:candidateId', protect, viewMocks, validateObjectIdParams('candidateId'), getMocksByCandidate);
router.put('/:id', protect, manageMocks, validateObjectIdParams('id'), validateBody({
    allowed: ['candidate', 'mockType', 'score', 'feedback', 'date', 'status', 'company'],
    numbers: ['score'],
    objectIds: ['candidate'],
    enums: { mockType: ['Technical', 'Final'], status: ['Pass', 'Fail'] },
}), updateMock);

module.exports = router;
