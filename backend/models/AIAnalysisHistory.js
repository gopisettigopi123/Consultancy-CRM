const mongoose = require('mongoose');

const aiAnalysisHistorySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    company: {
        type: String,
        default: 'BNS',
        index: true,
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        index: true,
    },
    feature: {
        type: String,
        enum: [
            'tech_finder',
            'jd_extractor',
            'resume_analyzer',
            'resume_parser',
            'interview_prep',
            'email_assistant',
            'daily_report',
            'duplicate_detection',
        ],
        required: true,
        index: true,
    },
    inputHash: {
        type: String,
        index: true,
    },
    inputSummary: {
        type: String,
        default: '',
    },
    candidate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Candidate',
        default: null,
    },
    result: {
        type: mongoose.Schema.Types.Mixed,
        required: true,
    },
    modelUsed: {
        type: String,
        default: '',
    },
    cached: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
});

aiAnalysisHistorySchema.index({ feature: 1, inputHash: 1, createdAt: -1 });
aiAnalysisHistorySchema.index({ companyId: 1, feature: 1, inputHash: 1, createdAt: -1 });

module.exports = mongoose.model('AIAnalysisHistory', aiAnalysisHistorySchema);
