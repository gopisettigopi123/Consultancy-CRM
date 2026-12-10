const mongoose = require('mongoose');

const payrollSchema = new mongoose.Schema({
    paymentId: {
        type: String,
        required: true,
        trim: true,
    },
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
        default: null,
    },
    employeeName: {
        type: String,
        required: true,
        trim: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    month: {
        type: String,
        required: true,
        trim: true,
    },
    disbursementDate: {
        type: String,
        default: '-',
    },
    status: {
        type: String,
        enum: ['Paid', 'Processing', 'On Hold'],
        default: 'Processing',
    },
    notes: {
        type: String,
        default: '',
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

payrollSchema.index({ companyId: 1, paymentId: 1 }, { unique: true });
payrollSchema.index({ companyId: 1, employee: 1, month: 1 });

module.exports = mongoose.model('Payroll', payrollSchema);
