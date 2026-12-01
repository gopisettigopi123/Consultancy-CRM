const JobRequirement = require('../models/JobRequirement');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get all job requirements
// @route   GET /api/requirements
// @access  Private
exports.getRequirements = async (req, res) => {
    try {
        const { status, search, company } = req.query;
        const query = {};
        if (status) query.status = status;
        if (company && company !== 'ALL') query.company = company;
        if (search) {
            const rx = { $regex: search, $options: 'i' };
            query.$or = [
                { jobTitle: rx },
                { clientName: rx },
                { vendorName: rx },
                { requirementCode: rx },
                { location: rx },
            ];
        }

        const data = await JobRequirement.find(query)
            .populate('vendor', 'vendorName vendorCompany')
            .populate('createdBy', 'name')
            .sort({ createdAt: -1 });

        res.json({ success: true, count: data.length, data });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Create job requirement
// @route   POST /api/requirements
// @access  Private
exports.createRequirement = async (req, res) => {
    try {
        const payload = {
            ...req.body,
            createdBy: req.user?._id || null,
        };
        if (typeof payload.mandatorySkills === 'string') {
            payload.mandatorySkills = payload.mandatorySkills.split(',').map((s) => s.trim()).filter(Boolean);
        }
        if (typeof payload.preferredSkills === 'string') {
            payload.preferredSkills = payload.preferredSkills.split(',').map((s) => s.trim()).filter(Boolean);
        }
        if (!payload.vendor) delete payload.vendor;

        const data = await JobRequirement.create(payload);

        await ActivityLog.create({
            user: req.user._id,
            action: 'CREATED_REQUIREMENT',
            details: `Created requirement ${data.requirementCode}: ${data.jobTitle} (${data.clientName})`,
        }).catch(() => {});

        res.status(201).json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

// @desc    Update job requirement
// @route   PUT /api/requirements/:id
// @access  Private
exports.updateRequirement = async (req, res) => {
    try {
        const payload = { ...req.body };
        if (typeof payload.mandatorySkills === 'string') {
            payload.mandatorySkills = payload.mandatorySkills.split(',').map((s) => s.trim()).filter(Boolean);
        }
        if (typeof payload.preferredSkills === 'string') {
            payload.preferredSkills = payload.preferredSkills.split(',').map((s) => s.trim()).filter(Boolean);
        }
        if (!payload.vendor) delete payload.vendor;

        const data = await JobRequirement.findByIdAndUpdate(req.params.id, payload, {
            new: true,
            runValidators: true,
        });
        if (!data) return res.status(404).json({ success: false, error: 'Requirement not found' });

        res.json({ success: true, data });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

// @desc    Delete job requirement
// @route   DELETE /api/requirements/:id
// @access  Private
exports.deleteRequirement = async (req, res) => {
    try {
        const data = await JobRequirement.findByIdAndDelete(req.params.id);
        if (!data) return res.status(404).json({ success: false, error: 'Requirement not found' });
        res.json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
