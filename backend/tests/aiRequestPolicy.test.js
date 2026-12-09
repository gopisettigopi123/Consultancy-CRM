const test = require('node:test');
const assert = require('node:assert/strict');
const { GoogleGenAI } = require('@google/genai');
const { parseStructuredResponse, runAIRequest } = require('../services/ai/aiRequestPolicy');

const primaryModel = 'gemini-3.8-flash';
const fallbackModel = 'gemini-3.6-flash';
const content = (text) => ({
    candidates: [{ content: { role: 'model', parts: [{ text }] }, finishReason: 'STOP' }],
    usageMetadata: { promptTokenCount: 2, candidatesTokenCount: 3, totalTokenCount: 5 },
});
const providerError = (status, message, statusText = 'UNAVAILABLE') => ({
    error: { code: status, message, status: statusText },
});
const response = (status, data, headers = {}) => new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
});

const invoke = (fetchImpl, overrides = {}) => {
    const client = new GoogleGenAI({
        apiKey: 'test-key-not-used',
        httpOptions: { retryOptions: { attempts: 1, httpStatusCodes: [] } },
    });
    return runAIRequest({
        client,
        params: {
            contents: 'Synthetic job description and resume for a provider-mocked test.',
            config: { responseMimeType: 'application/json' },
        },
        primaryModel,
        fallbackModel,
        maxRetries: 2,
        timeoutMs: 500,
        initialDelayMs: 0,
        maxDelayMs: 0,
        fetchImpl,
        random: () => 0,
        ...overrides,
    });
};

const modelFromRequest = (url) => {
    const path = new URL(url).pathname;
    return decodeURIComponent(path.split('/models/')[1].split(':')[0]);
};

test('a successful provider response is returned without a retry', async () => {
    let calls = 0;
    const result = await invoke(async () => {
        calls += 1;
        return response(200, content('{"ok":true}'));
    });

    assert.equal(calls, 1);
    assert.equal(result.modelUsed, primaryModel);
    assert.equal(result.response.text, '{"ok":true}');
});

test('a transient 503 is retried and a later successful response is returned', async () => {
    let calls = 0;
    const result = await invoke(async () => {
        calls += 1;
        return calls < 2
            ? response(503, providerError(503, 'Temporary service overload'))
            : response(200, content('{"ok":true}'));
    });

    assert.equal(calls, 2);
    assert.equal(result.response.text, '{"ok":true}');
});

test('a transient 503 returns a safe unavailable error after the retry limit', async () => {
    let calls = 0;
    await assert.rejects(
        invoke(async () => {
            calls += 1;
            return response(503, providerError(503, 'Temporary service overload'));
        }),
        (error) => error.code === 'AI_TEMPORARY_UNAVAILABLE',
    );
    assert.equal(calls, 3);
});

test('retry attempts are bounded and an exhausted primary request uses the configured fallback once', async () => {
    const callsByModel = new Map();
    const result = await invoke(async (url) => {
        const model = modelFromRequest(url);
        callsByModel.set(model, (callsByModel.get(model) || 0) + 1);
        return model === primaryModel
            ? response(503, providerError(503, 'Temporary service overload'))
            : response(200, content('{"fallback":true}'));
    }, { fallbackEnabled: true });

    assert.equal(callsByModel.get(primaryModel), 3);
    assert.equal(callsByModel.get(fallbackModel), 1);
    assert.equal(result.modelUsed, fallbackModel);
});

test('temporary provider rate limiting honors Retry-After and retries', async () => {
    let calls = 0;
    const result = await invoke(async () => {
        calls += 1;
        return calls === 1
            ? response(429, providerError(429, 'Too many requests', 'RESOURCE_EXHAUSTED'), { 'retry-after-ms': '0' })
            : response(200, content('{"ok":true}'));
    });

    assert.equal(calls, 2);
    assert.equal(result.response.text, '{"ok":true}');
});

test('a per-minute quota response is treated as temporary rate limiting, not daily exhaustion', async () => {
    let calls = 0;
    const result = await invoke(async () => {
        calls += 1;
        return calls === 1
            ? response(429, providerError(429, "Quota exceeded for GenerateContentRequestsPerMinutePerProjectPerModel", 'RESOURCE_EXHAUSTED'), { 'retry-after-ms': '0' })
            : response(200, content('{"ok":true}'));
    });

    assert.equal(calls, 2);
    assert.equal(result.response.text, '{"ok":true}');
});

test('a provider daily quota error is not retried', async () => {
    let calls = 0;
    await assert.rejects(
        invoke(async () => {
            calls += 1;
            return response(429, providerError(429, 'Daily quota has been exhausted', 'RESOURCE_EXHAUSTED'));
        }),
        (error) => error.code === 'AI_PROVIDER_QUOTA_EXHAUSTED',
    );
    assert.equal(calls, 1);
});

test('provider authentication errors are not retried', async () => {
    let calls = 0;
    await assert.rejects(
        invoke(async () => {
            calls += 1;
            return response(401, providerError(401, 'Invalid API key', 'UNAUTHENTICATED'));
        }),
        (error) => error.code === 'AI_AUTH_FAILED',
    );
    assert.equal(calls, 1);
});

test('transient network failures retry within the configured attempt bound', async () => {
    let calls = 0;
    const result = await invoke(async () => {
        calls += 1;
        if (calls === 1) throw new TypeError('fetch failed');
        return response(200, content('{"ok":true}'));
    });

    assert.equal(calls, 2);
    assert.equal(result.response.text, '{"ok":true}');
});

test('the total request timeout aborts an in-flight provider request', async () => {
    await assert.rejects(
        invoke((url, init) => new Promise((resolve, reject) => {
            init.signal.addEventListener('abort', () => {
                const error = new Error('aborted');
                error.name = 'AbortError';
                reject(error);
            }, { once: true });
        }), { timeoutMs: 20 }),
        (error) => error.code === 'AI_REQUEST_TIMEOUT',
    );
});

test('malformed or schema-invalid structured responses are rejected safely', () => {
    const schema = {
        type: 'OBJECT',
        properties: { title: { type: 'STRING' } },
        required: ['title'],
    };

    assert.throws(
        () => parseStructuredResponse({ text: '{bad json' }, schema),
        (error) => error.code === 'AI_INVALID_RESPONSE',
    );
    assert.throws(
        () => parseStructuredResponse({ text: '{"title":3}' }, schema),
        (error) => error.code === 'AI_INVALID_RESPONSE',
    );
});

test('an uploaded resume and job description are passed to a mocked structured analysis request', async () => {
    const resumeText = 'Synthetic candidate has delivered Node.js services for Acme projects since 2021.';
    const jdText = 'Seeking a Node.js engineer to deliver backend services and collaborate with product teams.';
    const expectedResult = {
        mandatorySkillCoverage: [{ skill: 'Node.js', evidenceStatus: 'matched', evidence: 'delivered Node.js services' }],
        preferredSkillCoverage: [],
        relevantExperience: 'Documented Node.js service experience.',
        domainExperience: 'Not specified.',
        certificationGaps: [],
        clientExperience: [],
        hiringManagerConcerns: [],
        recommendations: ['Keep the documented service experience clear.'],
    };
    const originalExtract = require('../services/core/documentTextService').extractDocumentText;
    const documentTextService = require('../services/core/documentTextService');
    const AIUsage = require('../models/AIUsage');
    const originalCreate = AIUsage.create;
    const originalFetch = globalThis.fetch;
    const originalApiKey = process.env.GEMINI_API_KEY;
    const requests = [];

    documentTextService.extractDocumentText = async (buffer, extension) => {
        assert.equal(extension, '.docx');
        assert.ok(Buffer.isBuffer(buffer));
        return resumeText;
    };
    AIUsage.create = async () => ({});
    process.env.GEMINI_API_KEY = 'test-key-not-used';
    globalThis.fetch = async (url, init) => {
        requests.push(JSON.parse(init.body));
        return response(200, content(JSON.stringify(expectedResult)));
    };

    try {
        const resumeStudioService = require('../services/ai/resumeStudioService');
        const aiService = require('../services/ai/aiService');
        const input = await resumeStudioService.resolveResumeStudioInput({
            body: { jdText, yearsExperience: '4' },
            file: { originalname: 'synthetic-resume.docx', buffer: Buffer.from('synthetic file bytes') },
        }, 'BNS');
        input.mandatorySkills = ['Node.js'];

        const result = await aiService.analyzeResumeForStudio(input, { userId: 'mock-user', company: 'BNS' });

        assert.equal(result.result.mandatorySkillCoverage[0].skill, 'Node.js');
        assert.equal(requests.length, 1);
        assert.equal(aiService.getProviderStatus().state, 'available');
        assert.equal(aiService.getProviderStatus().model, primaryModel);
        const prompt = requests[0].contents;
        assert.ok(JSON.stringify(prompt).includes(jdText));
        assert.ok(JSON.stringify(prompt).includes(resumeText));
    } finally {
        documentTextService.extractDocumentText = originalExtract;
        AIUsage.create = originalCreate;
        globalThis.fetch = originalFetch;
        if (originalApiKey === undefined) delete process.env.GEMINI_API_KEY;
        else process.env.GEMINI_API_KEY = originalApiKey;
    }
});
