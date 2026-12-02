const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { allowAccess } = require('../middlewares/permissionMiddleware');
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
    .post(protect, manageTraining, createTraining);

router.get('/candidate/:candidateId', protect, viewTraining, getTrainingByCandidate);
router.put('/:id', protect, manageTraining, updateTraining);

module.exports = router;
