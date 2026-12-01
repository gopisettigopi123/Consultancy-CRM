const InterviewEvent = require('../models/InterviewEvent');
const ActivityLog = require('../models/ActivityLog');

exports.getInterviews = async (req, res) => {
    try {
        const { status, company } = req.query;
        const query = {};
        if (status) query.status = status;
        if (company && company !== 'ALL') query.company = company;

        const data = await InterviewEvent.find(query)
            .populate('candidate', 'fullName email technology')
            .sort({ interviewDate: 1 });

        res.json({ success: true, count: data.length, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.createInterview = async (req, res) => {
    try {
        const payload = { ...req.body };
        if (!payload.candidate) delete payload.candidate;

        const data = await InterviewEvent.create(payload);

        await ActivityLog.create({
            user: req.user._id,
            action: 'SCHEDULED_INTERVIEW',
            details: `Scheduled ${data.round} interview for ${data.candidateName} (${data.clientName})`,
        }).catch(() => {});

        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

exports.updateInterview = async (req, res) => {
    try {
        const payload = { ...req.body };
        if (!payload.candidate) delete payload.candidate;

        const data = await InterviewEvent.findByIdAndUpdate(req.params.id, payload, {
            new: true,
            runValidators: true,
        });
        if (!data) return res.status(404).json({ success: false, error: 'Interview not found' });
        res.json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

exports.deleteInterview = async (req, res) => {
    try {
        const data = await InterviewEvent.findByIdAndDelete(req.params.id);
        if (!data) return res.status(404).json({ success: false, error: 'Interview not found' });
        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
