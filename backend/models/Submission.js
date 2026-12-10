const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
    candidate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Candidate',
        required: true,
    },
    vendor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
        required: true,
    },
    clientName: {
        type: String,
        required: true,
    },
    submissionDate: {
        type: Date,
        default: Date.now,
    },
    rate: {
        type: Number,
    },
    status: {
        type: String,
        enum: ['Submitted', 'Interview Scheduled', 'Rejected', 'Selected'],
        default: 'Submitted',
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

submissionSchema.index({ company: 1, status: 1 });
submissionSchema.index({ companyId: 1, status: 1, submissionDate: -1 });
submissionSchema.index({ company: 1, submissionDate: -1 });
submissionSchema.index({ companyId: 1, submissionDate: -1 });

module.exports = mongoose.model('Submission', submissionSchema);
