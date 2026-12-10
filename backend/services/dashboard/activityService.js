const ActivityLog = require('../../models/ActivityLog');
const { scopeCompanyId, withCompany } = require('../../utils/companyScope');

const recordActivity = async (userId, action, details, scope) => {
    try {
        if (!userId) return;
        const companyId = scopeCompanyId(scope);
        await ActivityLog.create({
            user: userId,
            action,
            details,
            ...(companyId ? { companyId } : {}),
        });
    } catch (error) {
        console.error('Failed to record activity log:', error.message);
    }
};

const listRecent = async (limit = 100, userId, scope) => {
    const filter = userId ? { user: userId } : {};
    const scoped = withCompany(filter, scope);
    return ActivityLog.find(scoped)
        .populate('user', 'name email')
        .sort({ timestamp: -1 })
        .limit(limit);
};

module.exports = { recordActivity, listRecent };
