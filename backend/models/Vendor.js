const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
    vendorName: {
        type: String,
        required: true,
    },
    technology: {
        type: String,
    },
    location: {
        type: String,
    },
    rate: {
        type: String,
    },
    vendorCompany: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    client: {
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

vendorSchema.index({ company: 1, createdAt: -1 });
vendorSchema.index({ companyId: 1, createdAt: -1 });

module.exports = mongoose.model('Vendor', vendorSchema);
