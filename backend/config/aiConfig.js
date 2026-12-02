const toBool = (val, defaultVal = true) => {
    if (val === undefined || val === null || val === '') return defaultVal;
    return String(val).toLowerCase() === 'true';
};

const toInt = (val, defaultVal) => {
    const parsed = parseInt(val, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : defaultVal;
};

const toBoundedInt = (val, defaultVal, maxVal) => {
    const parsed = parseInt(val, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.min(parsed, maxVal) : defaultVal;
};

module.exports = {
    provider: String(process.env.AI_PROVIDER || 'gemini').trim().toLowerCase(),
    gemini: {
        apiKey: process.env.GEMINI_API_KEY || '',
        model: process.env.AI_PRIMARY_MODEL || process.env.GEMINI_MODEL || 'gemini-3.8-flash',
        fallbackModel: process.env.AI_FALLBACK_MODEL || 'gemini-3.6-flash',
        fallbackEnabled: toBool(process.env.AI_FALLBACK_ENABLED, false),
    },
    limits: {
        timeoutMs: Math.min(toInt(process.env.AI_REQUEST_TIMEOUT_MS, 25000), 120000),
        maxRetries: toBoundedInt(process.env.AI_MAX_RETRIES, 2, 5),
        dailyLimitPerUser: toInt(process.env.AI_DAILY_LIMIT_PER_USER, 50),
        rateLimitPerMin: toInt(process.env.AI_RATE_LIMIT_PER_MIN, 12),
        cacheTtlMinutes: toInt(process.env.AI_CACHE_TTL_MINUTES, 60),
        maxInputChars: toInt(process.env.AI_MAX_INPUT_CHARS, 25000),
    },
    features: {
        hub: toBool(process.env.AI_HUB_ENABLED, true),
        tech_finder: toBool(process.env.AI_TECH_FINDER_ENABLED, true),
        jd_extractor: toBool(process.env.AI_JD_EXTRACTOR_ENABLED, true),
        resume_analyzer: toBool(process.env.AI_RESUME_ANALYZER_ENABLED, true),
        smart_search: toBool(process.env.AI_SMART_SEARCH_ENABLED, true),
    },
};
