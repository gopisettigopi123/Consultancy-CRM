const mongoose = require('mongoose');

const aiUsageSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
    },
    company: {
        type: String,
        default: 'BNS',
    },
    feature: {
        type: String,
        required: true,
    },
    modelUsed: {
        type: String,
        default: '',
    },
    promptTokens: {
        type: Number,
        default: 0,
    },
    responseTokens: {
        type: Number,
        default: 0,
    },
    totalTokens: {
        type: Number,
        default: 0,
    },
    estimatedCostUsd: {
        type: Number,
        default: 0,
    },
    latencyMs: {
        type: Number,
        default: 0,
    },
    cached: {
        type: Boolean,
        default: false,
    },
    success: {
        type: Boolean,
        default: true,
    },
    errorMessage: {
        type: String,
        default: '',
    },
    dateKey: {
        type: String,
        required: true,
        index: true,
    },
}, {
    timestamps: true,
});

aiUsageSchema.index({ user: 1, dateKey: 1 });

module.exports = mongoose.model('AIUsage', aiUsageSchema);
