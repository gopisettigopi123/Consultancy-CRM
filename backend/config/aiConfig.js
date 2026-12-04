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

const provider = String(process.env.AI_PROVIDER || 'gemini').trim().toLowerCase();
const geminiModel = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const groqModel = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
const fallbackProvider = String(process.env.AI_FALLBACK_PROVIDER || 'gemini').trim().toLowerCase();
const fallbackDefaultModel = fallbackProvider === 'groq'
    ? process.env.GROQ_FALLBACK_MODEL || 'openai/gpt-oss-20b'
    : process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.6-flash';

module.exports = {
    provider,
    primary: {
        provider,
        model: process.env.AI_PRIMARY_MODEL || (provider === 'groq' ? groqModel : geminiModel),
    },
    fallback: {
        provider: fallbackProvider,
        model: process.env.AI_FALLBACK_MODEL || fallbackDefaultModel,
        enabled: toBool(process.env.AI_FALLBACK_ENABLED, false),
    },
    gemini: {
        apiKey: process.env.GEMINI_API_KEY || '',
        model: geminiModel,
    },
    groq: {
        apiKey: process.env.GROQ_API_KEY || '',
        model: groqModel,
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
        jd_candidate_match: toBool(process.env.AI_JD_CANDIDATE_MATCH_ENABLED, true),
    },
};
