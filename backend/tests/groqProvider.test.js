const test = require('node:test');
const assert = require('node:assert/strict');
const groqProvider = require('../services/aiProviders/groqProvider');
const { parseStructuredResponse, runAIRequest } = require('../services/ai/aiRequestPolicy');

const models = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
const schema = {
    type: 'OBJECT',
    properties: {
        summary: { type: 'STRING' },
        skills: { type: 'ARRAY', items: { type: 'STRING' } },
        years: { type: 'NUMBER', nullable: true },
    },
    required: ['summary', 'skills'],
};

const groqResponse = (status, data, headers = {}) => new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
});

for (const model of models) {
    test(`Groq adapter requests ${model} with the existing JSON schema contract`, async () => {
        let capturedRequest;
        const content = JSON.stringify({ summary: 'Synthetic experience match.', skills: ['Node.js'], years: 4 });
        const result = await groqProvider.generateContent({
            apiKey: 'mock-groq-key',
            model,
            params: {
                contents: 'Synthetic resume and job description.',
                config: {
                    systemInstruction: 'Return JSON only.',
                    temperature: 0.15,
                    responseMimeType: 'application/json',
                    responseJsonSchema: schema,
                },
            },
            signal: new AbortController().signal,
            fetchImpl: async (url, options) => {
                capturedRequest = { url, options, body: JSON.parse(options.body) };
                return groqResponse(200, {
                    choices: [{ message: { content } }],
                    usage: { prompt_tokens: 11, completion_tokens: 7, total_tokens: 18 },
                });
            },
        });

        assert.equal(capturedRequest.url, 'https://api.groq.com/openai/v1/chat/completions');
        assert.equal(capturedRequest.options.headers.Authorization, 'Bearer mock-groq-key');
        assert.equal(capturedRequest.body.model, model);
        assert.deepEqual(capturedRequest.body.response_format.json_schema.schema.required, ['summary', 'skills']);
        assert.equal(capturedRequest.body.response_format.json_schema.strict, false);
        assert.deepEqual(parseStructuredResponse(result, schema), {
            summary: 'Synthetic experience match.',
            skills: ['Node.js'],
            years: 4,
        });
        assert.deepEqual(result.usageMetadata, {
            promptTokenCount: 11,
            candidatesTokenCount: 7,
            totalTokenCount: 18,
        });
    });
}

test('Groq requests use the shared Retry-After policy', async () => {
    let calls = 0;
    const requestProvider = (options) => groqProvider.generateContent({
        ...options,
        apiKey: 'mock-groq-key',
    });
    const result = await runAIRequest({
        requestProvider,
        primaryProvider: 'groq',
        primaryModel: models[0],
        params: {
            contents: 'Synthetic job description.',
            config: { responseMimeType: 'application/json' },
        },
        maxRetries: 1,
        timeoutMs: 300,
        initialDelayMs: 0,
        maxDelayMs: 0,
        random: () => 0,
        fetchImpl: async () => {
            calls += 1;
            return calls === 1
                ? groqResponse(429, { error: { message: 'Rate limit reached.' } }, { 'retry-after-ms': '0' })
                : groqResponse(200, {
                    choices: [{ message: { content: '{"summary":"ok","skills":[]}' } }],
                    usage: {},
                });
        },
    });

    assert.equal(calls, 2);
    assert.equal(result.providerUsed, 'groq');
});

test('cross-provider fallback uses the shared bounded request policy', async () => {
    const requests = [];
    const result = await runAIRequest({
        requestProvider: async ({ provider, model }) => {
            requests.push({ provider, model });
            if (provider === 'groq') {
                const error = new Error('Temporary service overload');
                error.status = 503;
                throw error;
            }
            return { text: '{"summary":"synthetic"}' };
        },
        primaryProvider: 'groq',
        primaryModel: models[0],
        fallbackProvider: 'gemini',
        fallbackModel: 'gemini-3.6-flash',
        fallbackEnabled: true,
        params: { contents: 'Synthetic resume and job description.' },
        maxRetries: 0,
        timeoutMs: 300,
        initialDelayMs: 0,
        fetchImpl: async () => { throw new Error('Unexpected fetch'); },
    });

    assert.deepEqual(requests, [
        { provider: 'groq', model: models[0] },
        { provider: 'gemini', model: 'gemini-3.6-flash' },
    ]);
    assert.equal(result.providerUsed, 'gemini');
    assert.equal(result.modelUsed, 'gemini-3.6-flash');
});

test('the shared AI service can route a synthetic JD analysis to configured Groq', async () => {
    const configKeys = ['AI_PROVIDER', 'AI_PRIMARY_MODEL', 'AI_FALLBACK_ENABLED', 'GROQ_API_KEY', 'GEMINI_API_KEY'];
    const originalEnv = Object.fromEntries(configKeys.map((key) => [key, process.env[key]]));
    const originalFetch = globalThis.fetch;
    const AIUsage = require('../models/AIUsage');
    const AIAnalysisHistory = require('../models/AIAnalysisHistory');
    const originalUsageCreate = AIUsage.create;
    const originalHistoryFindOne = AIAnalysisHistory.findOne;
    const originalHistoryCreate = AIAnalysisHistory.create;
    let usageRecord;
    const output = {
        primaryTechnologies: ['Node.js'],
        secondaryTechnologies: [],
        mandatorySkills: ['Node.js'],
        niceToHaveSkills: [],
        recommendedProfiles: [{
            roleTitle: 'Backend Engineer',
            stackFocus: 'Node.js',
            minExperienceYears: 3,
            rationale: 'Synthetic test evidence.',
        }],
        complexityLevel: 'Mid',
        summary: 'Synthetic job summary.',
    };
    let capturedRequest;

    process.env.AI_PROVIDER = 'groq';
    process.env.AI_PRIMARY_MODEL = models[0];
    process.env.AI_FALLBACK_ENABLED = 'false';
    process.env.GROQ_API_KEY = 'mock-groq-key';
    delete process.env.GEMINI_API_KEY;
    AIUsage.create = async (record) => {
        usageRecord = record;
        return {};
    };
    AIAnalysisHistory.findOne = () => ({
        sort() { return this; },
        async lean() { return null; },
    });
    AIAnalysisHistory.create = async () => ({ _id: 'mock-history-id' });
    globalThis.fetch = async (url, options) => {
        capturedRequest = { url, options, body: JSON.parse(options.body) };
        return groqResponse(200, {
            choices: [{ message: { content: JSON.stringify(output) } }],
            usage: { prompt_tokens: 19, completion_tokens: 13, total_tokens: 32 },
        });
    };

    try {
        const aiService = require('../services/ai/aiService');
        const result = await aiService.analyzeTechnologyFromJD(
            'Synthetic job description requiring Node.js services.',
            { userId: 'mock-user', company: 'BNS' },
        );

        assert.deepEqual(result.result.primaryTechnologies, ['Node.js']);
        assert.equal(result.modelUsed, models[0]);
        assert.equal(capturedRequest.body.model, models[0]);
        assert.equal(capturedRequest.options.headers.Authorization, 'Bearer mock-groq-key');
        assert.equal(aiService.getProviderStatus().provider, 'groq');
        assert.equal(usageRecord.estimatedCostUsd, 0.000016);
        assert.equal(aiService.isCostEstimateAvailable('groq', models[1]), true);
        assert.equal(aiService.isCostEstimateAvailable('groq', 'unlisted-model'), false);
    } finally {
        AIUsage.create = originalUsageCreate;
        AIAnalysisHistory.findOne = originalHistoryFindOne;
        AIAnalysisHistory.create = originalHistoryCreate;
        globalThis.fetch = originalFetch;
        for (const key of configKeys) {
            if (originalEnv[key] === undefined) delete process.env[key];
            else process.env[key] = originalEnv[key];
        }
    }
});
