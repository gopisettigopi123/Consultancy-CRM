const mongoose = require('mongoose');

const automationRuleSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        default: '',
    },
    company: {
        type: String,
        default: 'ALL',
    },
    trigger: {
        type: String,
        required: true,
    },
    conditions: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
    },
    action: {
        type: String,
        required: true,
    },
    actionConfig: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
    },
    requiresApproval: {
        type: Boolean,
        default: true,
    },
    enabled: {
        type: Boolean,
        default: false,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model('AutomationRule', automationRuleSchema);
