const GROQ_CHAT_COMPLETIONS_URL = 'https://api.groq.com/openai/v1/chat/completions';

const toJsonSchema = (schema) => {
    if (!schema || typeof schema !== 'object') return {};

    const typeName = String(schema.type || '').toLowerCase();
    const type = typeName === 'object' || typeName === 'array'
        || typeName === 'string' || typeName === 'number'
        || typeName === 'integer' || typeName === 'boolean'
        ? typeName
        : undefined;
    const output = {};

    if (type) output.type = schema.nullable ? [type, 'null'] : type;
    if (Array.isArray(schema.enum)) output.enum = schema.enum;

    if (typeName === 'object') {
        output.properties = Object.fromEntries(
            Object.entries(schema.properties || {}).map(([key, value]) => [key, toJsonSchema(value)]),
        );
        if (Array.isArray(schema.required)) output.required = schema.required;
    }

    if (typeName === 'array' && schema.items) {
        output.items = toJsonSchema(schema.items);
    }

    return output;
};

const toText = (content) => {
    if (typeof content === 'string') return content;
    if (Array.isArray(content)) {
        return content.map((part) => {
            if (typeof part === 'string') return part;
            if (typeof part?.text === 'string') return part.text;
            return '';
        }).filter(Boolean).join('\n');
    }
    if (typeof content?.text === 'string') return content.text;
    return content == null ? '' : JSON.stringify(content);
};

const generateContent = async ({
    apiKey,
    model,
    params,
    signal,
    fetchImpl = globalThis.fetch,
}) => {
    if (!apiKey) {
        const error = new Error('Groq API key is not configured.');
        error.code = 'AI_NOT_CONFIGURED';
        error.statusCode = 503;
        throw error;
    }
    if (typeof fetchImpl !== 'function') {
        throw new Error('Fetch is unavailable in this Node.js runtime.');
    }

    const { config = {} } = params;
    const messages = [];
    if (config.systemInstruction) {
        messages.push({ role: 'system', content: toText(config.systemInstruction) });
    }
    messages.push({ role: 'user', content: toText(params.contents) });

    const requestBody = {
        model,
        messages,
        temperature: config.temperature,
    };
    if (config.responseJsonSchema) {
        requestBody.response_format = {
            type: 'json_schema',
            json_schema: {
                name: 'crm_ai_response',
                strict: false,
                schema: toJsonSchema(config.responseJsonSchema),
            },
        };
    } else if (config.responseMimeType === 'application/json') {
        requestBody.response_format = { type: 'json_object' };
    }

    const response = await fetchImpl(GROQ_CHAT_COMPLETIONS_URL, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal,
    });

    let responseBody;
    try {
        responseBody = await response.json();
    } catch {
        responseBody = null;
    }

    if (!response.ok) {
        const error = new Error(responseBody?.error?.message || `Groq request failed with status ${response.status}.`);
        error.status = response.status;
        throw error;
    }

    const choice = responseBody?.choices?.[0];
    const usage = responseBody?.usage || {};
    return {
        text: typeof choice?.message?.content === 'string' ? choice.message.content : '',
        usageMetadata: {
            promptTokenCount: usage.prompt_tokens || 0,
            candidatesTokenCount: usage.completion_tokens || 0,
            totalTokenCount: usage.total_tokens || (usage.prompt_tokens || 0) + (usage.completion_tokens || 0),
        },
    };
};

module.exports = { generateContent, toJsonSchema };
