const aiConfig = require('../config/aiConfig');
const AIUsage = require('../models/AIUsage');
const { requirePermission } = require('./permissionMiddleware');
const { withCompany } = require('../utils/companyScope');

// Sliding-window in-memory rate limiter per user (minute-level burst guard)
const userRequestsMap = new Map();

const getTodayKey = () => new Date().toISOString().slice(0, 10);

/**
 * Feature-flag guard for individual AI tools.
 */
const requireFeatureFlag = (featureKey) => {
    return (req, res, next) => {
        if (!aiConfig.features.hub || !aiConfig.features[featureKey]) {
            return res.status(403).json({
                success: false,
                error: `Feature "${featureKey}" is currently disabled by administrator configuration.`,
            });
        }
        next();
    };
};

/**
 * Per-user per-minute rate limit + daily quota enforcement.
 */
const aiRateAndQuotaGuard = async (req, res, next) => {
    try {
        const userId = String(req.user._id);
        const now = Date.now();
        const oneMinAgo = now - 60 * 1000;

        const timestamps = (userRequestsMap.get(userId) || []).filter((t) => t > oneMinAgo);
        if (timestamps.length >= aiConfig.limits.rateLimitPerMin) {
            return res.status(429).json({
                success: false,
                error: `AI rate limit exceeded (${aiConfig.limits.rateLimitPerMin} requests/minute). Please wait briefly.`,
                code: 'CRM_RATE_LIMITED',
            });
        }
        timestamps.push(now);
        userRequestsMap.set(userId, timestamps);

        const todayUsed = await AIUsage.countDocuments(withCompany({
            user: req.user._id,
            dateKey: getTodayKey(),
            cached: false,
            success: true,
        }, req.companyScope));

        if (todayUsed >= aiConfig.limits.dailyLimitPerUser) {
            return res.status(429).json({
                success: false,
                error: `Daily AI usage quota reached (${aiConfig.limits.dailyLimitPerUser} live calls/day).`,
                code: 'CRM_DAILY_QUOTA_EXCEEDED',
            });
        }

        next();
    } catch (error) {
        next(error);
    }
};

module.exports = {
    requirePermission,
    requireFeatureFlag,
    aiRateAndQuotaGuard,
};
