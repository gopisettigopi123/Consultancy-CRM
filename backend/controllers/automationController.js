const AutomationRule = require('../models/AutomationRule');
const AutomationExecution = require('../models/AutomationExecution');
const { withCompany } = require('../utils/companyScope');

// @desc    List automation rules
// @route   GET /api/automations
// @access  Private (manage_automations)
exports.getAutomations = async (req, res) => {
    try {
        const rules = await AutomationRule.find({
            $or: [
                { scope: 'global' },
                withCompany({}, req.companyScope),
            ],
        })
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 })
            .lean();
        res.json({ success: true, data: rules });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    List automation execution logs
// @route   GET /api/automations/executions
// @access  Private (manage_automations)
exports.getAutomationExecutions = async (req, res) => {
    try {
        const logs = await AutomationExecution.find(withCompany({}, req.companyScope))
            .populate('rule', 'name trigger action')
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();
        res.json({ success: true, data: logs });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
