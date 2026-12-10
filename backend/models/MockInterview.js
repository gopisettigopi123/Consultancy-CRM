const mongoose = require('mongoose');

const mockInterviewSchema = new mongoose.Schema({
    candidate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Candidate',
        required: true,
    },
    mockType: {
        type: String,
        enum: ['Technical', 'Final'],
        required: true,
    },
    score: {
        type: Number,
    },
    feedback: {
        type: String,
        required: true,
    },
    date: {
        type: Date,
        default: Date.now,
    },
    status: {
        type: String,
        enum: ['Pass', 'Fail'],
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

mockInterviewSchema.index({ company: 1, status: 1 });
mockInterviewSchema.index({ companyId: 1, status: 1 });

module.exports = mongoose.model('MockInterview', mockInterviewSchema);
