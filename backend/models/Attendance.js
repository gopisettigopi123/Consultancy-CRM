const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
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
    date: {
        type: String,
        required: true,
    },
    checkIn: {
        type: String,
        default: '-',
    },
    checkOut: {
        type: String,
        default: '-',
    },
    duration: {
        type: String,
        default: '-',
    },
    status: {
        type: String,
        enum: ['Present', 'Late', 'Absent', 'Half Day'],
        default: 'Present',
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

attendanceSchema.index({ companyId: 1, employee: 1, date: 1 });
attendanceSchema.index({ companyId: 1, date: -1, createdAt: -1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
