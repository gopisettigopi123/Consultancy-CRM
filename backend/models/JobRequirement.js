const mongoose = require('mongoose');

const jobRequirementSchema = new mongoose.Schema({
    requirementCode: {
        type: String,
        trim: true,
    },
    jobTitle: {
        type: String,
        required: true,
        trim: true,
    },
    clientName: {
        type: String,
        required: true,
        trim: true,
    },
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
        default: null,
    },
    vendorName: {
        type: String,
        default: '',
        trim: true,
    },
    company: {
        type: String,
        enum: ['BNS', 'CQ', 'TB', 'ALICE'],
        default: 'BNS',
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        index: true,
    },
    experienceRequired: {
        type: String,
        default: '',
    },
    location: {
        type: String,
        default: '',
    },
    workArrangement: {
        type: String,
        enum: ['Remote', 'Hybrid', 'Onsite', 'Not specified'],
        default: 'Not specified',
    },
    employmentType: {
        type: String,
        enum: ['C2C', 'W2', 'Full-Time', 'Contract', 'Not specified'],
        default: 'Not specified',
    },
    rate: {
        type: String,
        default: '',
    },
    duration: {
        type: String,
        default: '',
    },
    mandatorySkills: {
        type: [String],
        default: [],
    },
    preferredSkills: {
        type: [String],
        default: [],
    },
    description: {
        type: String,
        default: '',
    },
    status: {
        type: String,
        enum: ['Open', 'In Progress', 'Filled', 'Closed', 'On Hold'],
        default: 'Open',
    },
    priority: {
        type: String,
        enum: ['High', 'Medium', 'Low'],
        default: 'Medium',
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
    },
}, {
    timestamps: true,
});

jobRequirementSchema.index({ companyId: 1, status: 1, createdAt: -1 });
jobRequirementSchema.index({ companyId: 1, requirementCode: 1 }, { unique: true });

jobRequirementSchema.pre('save', async function () {
    if (!this.requirementCode) {
        const scope = this.companyId ? { companyId: this.companyId } : { company: this.company };
        const count = await mongoose.model('JobRequirement').countDocuments(scope);
        this.requirementCode = `REQ-${1001 + count}`;
    }
});

module.exports = mongoose.model('JobRequirement', jobRequirementSchema);
