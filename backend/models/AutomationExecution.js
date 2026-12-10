const mongoose = require('mongoose');

const automationExecutionSchema = new mongoose.Schema({
    rule: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'AutomationRule',
        required: true,
        index: true,
    },
    company: {
        type: String,
        default: 'BNS',
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        index: true,
    },
    status: {
        type: String,
        enum: ['Pending Approval', 'Executed', 'Skipped', 'Failed'],
        default: 'Pending Approval',
    },
    triggeredBy: {
        type: String,
        default: 'system',
    },
    details: {
        type: String,
        default: '',
    },
    payload: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
    },
}, {
    timestamps: true,
});

automationExecutionSchema.index({ companyId: 1, rule: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('AutomationExecution', automationExecutionSchema);
