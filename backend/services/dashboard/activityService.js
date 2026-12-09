const ActivityLog = require('../../models/ActivityLog');

const recordActivity = async (userId, action, details) => {
    try {
        if (!userId) return;
        await ActivityLog.create({ user: userId, action, details });
    } catch (error) {
        console.error('Failed to record activity log:', error.message);
    }
};

const listRecent = async (limit = 100, userId) => {
    const filter = userId ? { user: userId } : {};
    return ActivityLog.find(filter)
        .populate('user', 'name email')
        .sort({ timestamp: -1 })
        .limit(limit);
};

module.exports = { recordActivity, listRecent };
