const generateContent = ({ client, model, params, signal, timeoutMs, fetchImpl }) => client.models.generateContent({
    ...params,
    model,
    config: {
        ...params.config,
        abortSignal: signal,
        httpOptions: {
            ...params.config?.httpOptions,
            timeout: timeoutMs,
            retryOptions: { attempts: 1, httpStatusCodes: [] },
            fetch: fetchImpl,
        },
    },
});

module.exports = { generateContent };
