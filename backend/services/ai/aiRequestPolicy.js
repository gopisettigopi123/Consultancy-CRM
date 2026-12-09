const geminiProvider = require('../aiProviders/geminiProvider');

class AIRequestError extends Error {
    constructor(message, statusCode, code, options = {}) {
        super(message);
        this.name = 'AIRequestError';
        this.statusCode = statusCode;
        this.code = code;
        this.retryable = Boolean(options.retryable);
        this.fallbackEligible = Boolean(options.fallbackEligible);
        this.providerState = options.providerState || 'configured';
    }
}

const publicErrors = {
    AI_NOT_CONFIGURED: 'AI service is not configured. Contact your administrator.',
    AI_PROVIDER_UNSUPPORTED: 'The configured AI provider is not supported.',
    AI_TEMPORARY_UNAVAILABLE: 'The AI service is temporarily unavailable. Please try again shortly.',
    AI_PROVIDER_RATE_LIMITED: 'The AI provider is receiving too many requests. Wait a moment and try again.',
    AI_PROVIDER_QUOTA_EXHAUSTED: 'The AI provider quota appears to be exhausted. Please try again later or contact your administrator.',
    AI_AUTH_FAILED: 'AI provider authentication failed. Contact your administrator.',
    AI_BILLING_REQUIRED: 'AI provider billing or quota configuration is preventing requests. Contact your administrator.',
    AI_REQUEST_TIMEOUT: 'The AI request timed out. Please try again.',
    AI_UNSUPPORTED_MODEL: 'The configured AI model is unavailable or does not support this request. Contact your administrator.',
    AI_INVALID_PROVIDER_REQUEST: 'The AI provider could not process this request. Check the input and try again.',
    AI_INVALID_RESPONSE: 'The AI service returned an invalid response. Please try again.',
    AI_REQUEST_FAILED: 'The AI request could not be completed. Please try again.',
};

const providerStateForCode = (code) => {
    if (code === 'AI_AUTH_FAILED') return 'authentication_failed';
    if (code === 'AI_PROVIDER_RATE_LIMITED' || code === 'AI_PROVIDER_QUOTA_EXHAUSTED') return 'rate_limited';
    if (code === 'AI_TEMPORARY_UNAVAILABLE' || code === 'AI_REQUEST_TIMEOUT') return 'temporarily_unavailable';
    return 'configured';
};

const createAIRequestError = (code, options = {}) => new AIRequestError(
    publicErrors[code] || publicErrors.AI_REQUEST_FAILED,
    options.statusCode || (code === 'AI_REQUEST_TIMEOUT' ? 504 : 503),
    code,
    {
        retryable: options.retryable,
        fallbackEligible: options.fallbackEligible,
        providerState: options.providerState || providerStateForCode(code),
    },
);

const getErrorMessage = (error) => {
    if (typeof error?.message === 'string') return error.message;
    if (typeof error === 'string') return error;
    return '';
};

const getErrorStatus = (error) => {
    const status = Number(error?.status || error?.statusCode || error?.response?.status);
    return Number.isFinite(status) ? status : 0;
};

const isQuotaExhausted = (message) => {
    if (/(?:per[_\s-]*minute|per[_\s-]*second|requests?per(?:minute|second)|rate[- ]limit|\brpm\b|\brps\b)/i.test(message)) {
        return false;
    }
    return /\b(?:daily|per day|billing|quota.{0,30}(?:exhausted|exceeded)|(?:exhausted|exceeded).{0,30}quota)\b/i.test(message);
};

const isTransientNetworkError = (error) => {
    const codes = new Set([
        'ECONNRESET',
        'ETIMEDOUT',
        'EAI_AGAIN',
        'ENOTFOUND',
        'ECONNREFUSED',
        'UND_ERR_CONNECT_TIMEOUT',
        'UND_ERR_SOCKET',
    ]);
    let current = error;
    while (current) {
        if (current.name === 'TypeError' || current.name === 'AbortError' || codes.has(current.code)) return true;
        current = current.cause;
    }
    return false;
};

const classifyProviderError = (error) => {
    if (error instanceof AIRequestError) return error;
    if (error?.code === 'AI_NOT_CONFIGURED') {
        return createAIRequestError('AI_NOT_CONFIGURED');
    }

    const status = getErrorStatus(error);
    const message = getErrorMessage(error);
    const lowerMessage = message.toLowerCase();

    if (status === 429) {
        if (/billing|payment required/.test(lowerMessage)) {
            return createAIRequestError('AI_BILLING_REQUIRED', { statusCode: 503 });
        }
        if (isQuotaExhausted(message)) {
            return createAIRequestError('AI_PROVIDER_QUOTA_EXHAUSTED', { statusCode: 429 });
        }
        return createAIRequestError('AI_PROVIDER_RATE_LIMITED', {
            statusCode: 429,
            retryable: true,
        });
    }

    if (status === 401 || status === 403) {
        if (/billing|payment/.test(lowerMessage)) {
            return createAIRequestError('AI_BILLING_REQUIRED', { statusCode: 503 });
        }
        return createAIRequestError('AI_AUTH_FAILED', { statusCode: 503 });
    }

    if (
        status === 404
        || ((status === 400 || status === 0) && /model.{0,40}(?:not found|unsupported|not available|does not exist)/i.test(message))
    ) {
        return createAIRequestError('AI_UNSUPPORTED_MODEL', {
            statusCode: 503,
            fallbackEligible: true,
        });
    }

    if ([408, 500, 502, 503, 504].includes(status) || isTransientNetworkError(error)) {
        return createAIRequestError('AI_TEMPORARY_UNAVAILABLE', {
            statusCode: 503,
            retryable: true,
            fallbackEligible: true,
        });
    }

    if (status === 400) {
        return createAIRequestError('AI_INVALID_PROVIDER_REQUEST', { statusCode: 400 });
    }

    return createAIRequestError('AI_REQUEST_FAILED', { statusCode: 502 });
};

const parseRetryAfter = (headers) => {
    if (!headers?.get) return null;

    const retryAfterMs = headers.get('retry-after-ms');
    if (retryAfterMs !== null) {
        const milliseconds = Number(retryAfterMs);
        if (Number.isFinite(milliseconds) && milliseconds >= 0) return milliseconds;
    }

    const retryAfter = headers.get('retry-after');
    if (!retryAfter) return null;
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds) && seconds >= 0) return seconds * 1000;

    const date = Date.parse(retryAfter);
    return Number.isFinite(date) ? Math.max(0, date - Date.now()) : null;
};

const waitForRetry = (milliseconds, signal) => new Promise((resolve, reject) => {
    if (signal.aborted) {
        reject(createAIRequestError('AI_REQUEST_TIMEOUT'));
        return;
    }

    const timer = setTimeout(() => {
        signal.removeEventListener('abort', onAbort);
        resolve();
    }, milliseconds);
    const onAbort = () => {
        clearTimeout(timer);
        signal.removeEventListener('abort', onAbort);
        reject(createAIRequestError('AI_REQUEST_TIMEOUT'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
});

const runAIRequest = async ({
    requestProvider,
    primaryProvider = 'gemini',
    fallbackProvider = primaryProvider,
    client,
    params,
    primaryModel,
    fallbackModel,
    fallbackEnabled = false,
    maxRetries = 2,
    timeoutMs = 25000,
    initialDelayMs = 500,
    maxDelayMs = 4000,
    fetchImpl = globalThis.fetch,
    random = Math.random,
    onProviderStatus = () => {},
}) => {
    const controller = new AbortController();
    const deadline = Date.now() + timeoutMs;
    let timedOut = false;
    const timeout = setTimeout(() => {
        timedOut = true;
        controller.abort();
    }, timeoutMs);

    const timeoutError = () => createAIRequestError('AI_REQUEST_TIMEOUT', { statusCode: 504 });

    const requestModel = async (provider, model, retryLimit) => {
        for (let retryIndex = 0; ; retryIndex += 1) {
            const remainingMs = deadline - Date.now();
            if (remainingMs <= 0 || controller.signal.aborted) throw timeoutError();

            let retryAfterMs = null;
            const captureResponseHeaders = async (url, init) => {
                if (typeof fetchImpl !== 'function') {
                    throw new Error('Fetch is unavailable in this Node.js runtime.');
                }
                const response = await fetchImpl(url, init);
                retryAfterMs = parseRetryAfter(response.headers);
                return response;
            };

            try {
                const requestOptions = {
                    provider,
                    model,
                    params,
                    signal: controller.signal,
                    timeoutMs: remainingMs,
                    fetchImpl: captureResponseHeaders,
                };
                const response = requestProvider
                    ? await requestProvider(requestOptions)
                    : await geminiProvider.generateContent({
                        ...requestOptions,
                        client,
                    });
                onProviderStatus({ state: 'available', provider, model });
                return { response, providerUsed: provider, modelUsed: model };
            } catch (requestError) {
                if (timedOut || controller.signal.aborted) throw timeoutError();

                const classified = classifyProviderError(requestError);
                if (!classified.retryable || retryIndex >= retryLimit) throw classified;

                const remaining = deadline - Date.now();
                const exponentialDelay = initialDelayMs * (2 ** retryIndex);
                const jitteredDelay = exponentialDelay * (0.5 + (Math.max(0, Math.min(1, random())) / 2));
                const delayMs = retryAfterMs === null
                    ? Math.min(maxDelayMs, jitteredDelay)
                    : retryAfterMs;

                if (delayMs >= remaining) throw timeoutError();
                await waitForRetry(delayMs, controller.signal);
            }
        }
    };

    try {
        try {
            return await requestModel(primaryProvider, primaryModel, maxRetries);
        } catch (primaryError) {
            const classified = classifyProviderError(primaryError);
            if (
                fallbackEnabled
                && fallbackModel
                && (fallbackProvider !== primaryProvider || fallbackModel !== primaryModel)
                && classified.fallbackEligible
                && Date.now() < deadline
            ) {
                try {
                    return await requestModel(fallbackProvider, fallbackModel, 0);
                } catch (fallbackError) {
                    const finalError = classifyProviderError(fallbackError);
                    onProviderStatus({ state: finalError.providerState, provider: fallbackProvider, model: fallbackModel });
                    throw finalError;
                }
            }

            onProviderStatus({ state: classified.providerState, provider: primaryProvider, model: primaryModel });
            throw classified;
        }
    } finally {
        clearTimeout(timeout);
    }
};

const validateAgainstSchema = (value, schema, path = 'response') => {
    if (!schema || typeof schema !== 'object') return;
    if (value === null && schema.nullable) return;

    const type = String(schema.type || '').toLowerCase();
    const isValidType = type === 'object'
        ? value !== null && typeof value === 'object' && !Array.isArray(value)
        : type === 'array'
            ? Array.isArray(value)
            : type === 'integer'
                ? Number.isInteger(value)
                : type === 'number'
                    ? typeof value === 'number' && Number.isFinite(value)
                    : type === 'string'
                        ? typeof value === 'string'
                        : type === 'boolean'
                            ? typeof value === 'boolean'
                            : true;

    if (!isValidType || (schema.enum && !schema.enum.includes(value))) {
        throw createAIRequestError('AI_INVALID_RESPONSE', { statusCode: 502 });
    }

    if (type === 'object') {
        for (const key of schema.required || []) {
            if (!Object.prototype.hasOwnProperty.call(value, key)) {
                throw createAIRequestError('AI_INVALID_RESPONSE', { statusCode: 502 });
            }
        }
        for (const [key, propertySchema] of Object.entries(schema.properties || {})) {
            if (Object.prototype.hasOwnProperty.call(value, key)) {
                validateAgainstSchema(value[key], propertySchema, `${path}.${key}`);
            }
        }
    } else if (type === 'array' && schema.items) {
        value.forEach((entry, index) => validateAgainstSchema(entry, schema.items, `${path}[${index}]`));
    }
};

const parseStructuredResponse = (response, schema, transform = (result) => result) => {
    const rawText = response?.text;
    if (typeof rawText !== 'string' || !rawText.trim()) {
        throw createAIRequestError('AI_INVALID_RESPONSE', { statusCode: 502 });
    }

    let parsed;
    try {
        parsed = JSON.parse(rawText);
    } catch {
        throw createAIRequestError('AI_INVALID_RESPONSE', { statusCode: 502 });
    }

    validateAgainstSchema(parsed, schema);
    return transform(parsed);
};

module.exports = {
    AIRequestError,
    classifyProviderError,
    createAIRequestError,
    parseStructuredResponse,
    runAIRequest,
};
