const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const { validateObjectIdParams, validateBody } = require('../middlewares/validationMiddleware');
const { getAllTraining, getTrainingByCandidate, createTraining, updateTraining } = require('../controllers/trainingController');

const viewTraining = allowAccess({
    roles: ['Admin Team', 'Training Team'],
    permissions: ['view_training', 'manage_training'],
});
const manageTraining = allowAccess({
    roles: ['Admin Team', 'Training Team'],
    permissions: ['manage_training'],
});

router.route('/')
    .get(protect, viewTraining, getAllTraining)
    .post(protect, manageTraining, validateBody({
        allowed: ['candidate', 'batchName', 'firstSession', 'secondSession', 'mockGiven', 'movedToCallTraining', 'finalMock', 'marks', 'notes', 'company'],
        required: ['candidate', 'batchName'],
        objectIds: ['candidate'],
        booleans: ['mockGiven', 'movedToCallTraining', 'finalMock'],
    }), createTraining);

router.get('/candidate/:candidateId', protect, viewTraining, validateObjectIdParams('candidateId'), getTrainingByCandidate);
router.put('/:id', protect, manageTraining, validateObjectIdParams('id'), validateBody({
    allowed: ['candidate', 'batchName', 'firstSession', 'secondSession', 'mockGiven', 'movedToCallTraining', 'finalMock', 'marks', 'notes', 'company'],
    objectIds: ['candidate'],
    booleans: ['mockGiven', 'movedToCallTraining', 'finalMock'],
}), updateTraining);

module.exports = router;
