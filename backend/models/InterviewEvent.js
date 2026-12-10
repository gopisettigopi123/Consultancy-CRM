const mongoose = require('mongoose');

const interviewEventSchema = new mongoose.Schema({
    candidate: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Candidate',
        default: null,
    },
    candidateName: {
        type: String,
        required: true,
        trim: true,
    },
    clientName: {
        type: String,
        required: true,
        trim: true,
    },
    round: {
        type: String,
        enum: ['Screening', 'Technical', 'Final', 'Mock'],
        default: 'Technical',
    },
    interviewDate: {
        type: Date,
        required: true,
    },
    timezone: {
        type: String,
        default: 'America/New_York',
    },
    meetingLink: {
        type: String,
        default: '',
    },
    interviewer: {
        type: String,
        default: '',
    },
    status: {
        type: String,
        enum: ['Scheduled', 'Completed', 'Rescheduled', 'Cancelled'],
        default: 'Scheduled',
    },
    feedback: {
        type: String,
        default: '',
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
}, {
    timestamps: true,
});

interviewEventSchema.index({ companyId: 1, interviewDate: 1 });

module.exports = mongoose.model('InterviewEvent', interviewEventSchema);
