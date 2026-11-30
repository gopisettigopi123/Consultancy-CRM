const aiConfig = require('../config/aiConfig');
const AIUsage = require('../models/AIUsage');

// Sliding-window in-memory rate limiter per user (minute-level burst guard)
const userRequestsMap = new Map();

const getTodayKey = () => new Date().toISOString().slice(0, 10);

/**
 * RBAC permission check for AI & Automation routes.
 * Admin role bypasses; all other roles must hold at least one required permission slug.
 */
const requirePermission = (...slugs) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(403).json({ success: false, error: 'Access denied: no role assigned' });
        }
        const roleName = req.user.role.name || req.user.role;
        if (roleName === 'Admin') return next();

        const userSlugs = new Set((req.user.role.permissions || []).map((p) => p.slug));
        const allowed = slugs.some((s) => userSlugs.has(s));
        if (!allowed) {
            return res.status(403).json({
                success: false,
                error: `Permission denied. Requires one of: ${slugs.join(', ')}`,
            });
        }
        next();
    };
};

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
            });
        }
        timestamps.push(now);
        userRequestsMap.set(userId, timestamps);

        const todayUsed = await AIUsage.countDocuments({
            user: req.user._id,
            dateKey: getTodayKey(),
            cached: false,
            success: true,
        });

        if (todayUsed >= aiConfig.limits.dailyLimitPerUser) {
            return res.status(429).json({
                success: false,
                error: `Daily AI usage quota reached (${aiConfig.limits.dailyLimitPerUser} live calls/day).`,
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
