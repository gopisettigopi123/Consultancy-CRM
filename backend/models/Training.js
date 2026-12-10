const mongoose = require('mongoose');

const trainingSchema = new mongoose.Schema({
    candidate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Candidate',
        required: true,
    },
    batchName: {
        type: String,
        required: true,
    },
    firstSession: {
        type: Date,
    },
    secondSession: {
        type: Date,
    },
    mockGiven: {
        type: Boolean,
        default: false,
    },
    movedToCallTraining: {
        type: Boolean,
        default: false,
    },
    finalMock: {
        type: Boolean,
        default: false,
    },
    marks: {
        type: String,
    },
    notes: {
        type: String,
    },
    company: {
        type: String,
        enum: ['BNS', 'CQ', 'TB', 'ALICE'],
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        index: true,
    },
}, {
    timestamps: true,
});

trainingSchema.index({ company: 1, candidate: 1 });
trainingSchema.index({ companyId: 1, candidate: 1 });

module.exports = mongoose.model('Training', trainingSchema);
