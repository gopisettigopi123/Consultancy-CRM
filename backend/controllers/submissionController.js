const Submission = require('../models/Submission');

exports.getAllSubmissions = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        const query = status ? { status } : {};
        const total = await Submission.countDocuments(query);
        const data = await Submission.find(query)
            .populate('candidate', 'fullName email technology')
            .populate('vendor', 'vendorName companyName')
            .skip((page - 1) * limit)
            .limit(parseInt(limit))
            .sort({ submissionDate: -1 });
        res.json({ success: true, total, page: parseInt(page), pages: Math.ceil(total / limit), data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findDuplicateSubmission = async ({ candidate, vendor, clientName }) => {
    if (!candidate) return null;
    const orClauses = [];
    if (vendor) orClauses.push({ vendor });
    if (clientName && clientName.trim()) {
        orClauses.push({ clientName: { $regex: `^${escapeRegex(clientName.trim())}$`, $options: 'i' } });
    }
    if (orClauses.length === 0) return null;

    return Submission.findOne({
        candidate,
        $or: orClauses,
    })
        .populate('candidate', 'fullName')
        .populate('vendor', 'vendorName vendorCompany')
        .lean();
};

exports.checkDuplicateSubmission = async (req, res) => {
    try {
        const { candidate, vendor, clientName } = req.query;
        const existing = await findDuplicateSubmission({ candidate, vendor, clientName });
        res.json({
            success: true,
            duplicate: Boolean(existing),
            existingSubmission: existing,
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.createSubmission = async (req, res) => {
    try {
        const { candidate, vendor, clientName, forceCreate } = req.body;
        if (!forceCreate) {
            const existing = await findDuplicateSubmission({ candidate, vendor, clientName });
            if (existing) {
                return res.status(409).json({
                    success: false,
                    duplicate: true,
                    existingSubmission: existing,
                    error: `Duplicate submission detected: ${existing.candidate?.fullName || 'This candidate'} was already submitted to ${existing.clientName} (${existing.status}).`,
                });
            }
        }

        const data = await Submission.create(req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.updateSubmission = async (req, res) => {
    try {
        const data = await Submission.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!data) return res.status(404).json({ success: false, error: 'Submission not found' });
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getSubmissionsByCandidate = async (req, res) => {
    try {
        const data = await Submission.find({ candidate: req.params.candidateId })
            .populate('vendor', 'vendorName vendorCompany')
            .sort({ submissionDate: -1 });
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

