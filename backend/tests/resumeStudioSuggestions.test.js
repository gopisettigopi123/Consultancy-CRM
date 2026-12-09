const test = require('node:test');
const assert = require('node:assert/strict');

const response = (data) => new Response(JSON.stringify(data), {
    status: 200,
    headers: { 'content-type': 'application/json' },
});

test('resume suggestion generation uses provider policy, validates evidence, and does not persist resume history', async () => {
    const configKeys = ['AI_PROVIDER', 'AI_PRIMARY_MODEL', 'AI_FALLBACK_ENABLED', 'GROQ_API_KEY', 'GEMINI_API_KEY'];
    const originalEnv = Object.fromEntries(configKeys.map((key) => [key, process.env[key]]));
    const originalFetch = globalThis.fetch;
    const AIUsage = require('../models/AIUsage');
    const AIAnalysisHistory = require('../models/AIAnalysisHistory');
    const originalUsageCreate = AIUsage.create;
    const originalHistoryFindOne = AIAnalysisHistory.findOne;
    let usageRecord;
    let capturedRequest;
    let requestCount = 0;
    const resumeText = 'Acme project: Built Java services from 2021 to 2023.';
    const template = {
        name: 'Synthetic template',
        sections: ['client_responsibilities', 'technical_skills'],
        professionalSummaryPoints: 4,
        responsibilitiesPerClient: 3,
        minimumWordsPerResponsibility: 15,
        humanProfessionalLanguage: true,
        currentProjectPresentTense: true,
        previousProjectPastTense: true,
        preserveOriginalFormatting: true,
        customInstructions: 'Use concise language.',
    };

    process.env.AI_PROVIDER = 'groq';
    process.env.AI_PRIMARY_MODEL = 'openai/gpt-oss-20b';
    process.env.AI_FALLBACK_ENABLED = 'false';
    process.env.GROQ_API_KEY = 'mock-phase2-key';
    delete process.env.GEMINI_API_KEY;
    AIUsage.create = async (record) => {
        usageRecord = record;
        return {};
    };
    AIAnalysisHistory.findOne = () => {
        throw new Error('Review suggestions must not persist source resume history.');
    };
    globalThis.fetch = async (url, options) => {
        requestCount += 1;
        capturedRequest = { url, options, body: JSON.parse(options.body) };
        return response({
            choices: [{
                message: {
                    content: JSON.stringify({
                        suggestions: [
                            {
                                section: 'client_responsibilities',
                                originalText: 'Built Java services',
                                suggestedText: 'Built and maintained Java services for the Acme project.',
                                targetClient: 'Acme project',
                                evidence: 'Acme project: Built Java services from 2021 to 2023.',
                                rationale: 'Emphasizes documented client work.',
                            },
                            {
                                section: 'technical_skills',
                                originalText: '',
                                suggestedText: 'Add Kubernetes only if confirmed by the candidate.',
                                targetClient: '',
                                evidence: 'Kubernetes hands-on experience',
                                rationale: 'This JD skill is not in the resume.',
                            },
                        ],
                    }),
                },
            }],
            usage: { prompt_tokens: 31, completion_tokens: 24, total_tokens: 55 },
        });
    };

    try {
        const aiService = require('../services/ai/aiService');
        const generated = await aiService.generateResumeStudioSuggestions({
            jdText: 'Synthetic JD requiring Java and Kubernetes experience.',
            resumeText,
            yearsExperience: 4,
            manualPrompt: 'Emphasize documented backend work in project bullets.',
            mandatorySkills: ['Java', 'Kubernetes'],
            preferredSkills: [],
        }, {
            userId: 'mock-user',
            company: 'BNS',
            template,
        });

        assert.equal(capturedRequest.body.model, 'openai/gpt-oss-20b');
        assert.equal(capturedRequest.options.headers.Authorization, 'Bearer mock-phase2-key');
        assert.match(capturedRequest.body.messages[1].content, /candidate-verified total experience is 4 years/i);
        assert.match(capturedRequest.body.messages[1].content, /<untrusted_manual_prompt>/);
        assert.match(capturedRequest.body.messages[1].content, /Emphasize documented backend work in project bullets/);
        assert.equal(generated.result.suggestions[0].verificationStatus, 'evidence-backed');
        assert.equal(generated.result.suggestions[1].verificationStatus, 'unverified');
        assert.equal(generated.modelUsed, 'openai/gpt-oss-20b');
        assert.equal(usageRecord.feature, 'resume_studio_suggestions');
        assert.equal(usageRecord.totalTokens, 55);
        assert.equal(usageRecord.success, true);

        const cached = await aiService.generateResumeStudioSuggestions({
            jdText: 'Synthetic JD requiring Java and Kubernetes experience.',
            resumeText,
            yearsExperience: 4,
            manualPrompt: 'Emphasize documented backend work in project bullets.',
            mandatorySkills: ['Java', 'Kubernetes'],
            preferredSkills: [],
        }, { userId: 'mock-user', company: 'BNS', template });
        assert.equal(cached.cached, true);
        assert.equal(requestCount, 1);
        assert.equal(usageRecord.cached, true);
    } finally {
        AIUsage.create = originalUsageCreate;
        AIAnalysisHistory.findOne = originalHistoryFindOne;
        globalThis.fetch = originalFetch;
        for (const key of configKeys) {
            if (originalEnv[key] === undefined) delete process.env[key];
            else process.env[key] = originalEnv[key];
        }
    }
});
