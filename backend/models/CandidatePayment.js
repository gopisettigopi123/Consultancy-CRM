const mongoose = require('mongoose');

const candidatePaymentSchema = new mongoose.Schema({
    candidate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Candidate',
        default: null,
    },
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
        default: null,
    },
    company: {
        type: String,
        required: false,
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        index: true,
    },
    amount: {
        type: Number,
        required: false,
    },
    dueDate: {
        type: Date,
        required: false,
    },
    status: {
        type: String,
        enum: ['Upcoming', 'Paid', 'Overdue', 'Processing', 'On Hold'],
        default: 'Upcoming',
    },
    paymentId: { type: String, trim: true },
    month: { type: String, trim: true },
    basicSalary: { type: Number, default: 0 },
    allowances: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    netAmount: { type: Number },
    paymentMode: { type: String, trim: true, default: '' },
    transactionReference: { type: String, trim: true, default: '' },
    notes: { type: String, trim: true, default: '' },
    paidDate: { type: Date },
}, {
    timestamps: true,
});

candidatePaymentSchema.index({ companyId: 1, status: 1, dueDate: 1 });
candidatePaymentSchema.index({ companyId: 1, employee: 1, month: 1 });

module.exports = mongoose.model('CandidatePayment', candidatePaymentSchema);
