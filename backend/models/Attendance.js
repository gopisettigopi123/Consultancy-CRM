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
}, {
    timestamps: true,
});

module.exports = mongoose.model('Attendance', attendanceSchema);
