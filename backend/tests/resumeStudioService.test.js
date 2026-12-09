const test = require('node:test');
const assert = require('node:assert/strict');
const AppError = require('../utils/AppError');
const mammoth = require('mammoth');
const { extractDocumentText } = require('../services/core/documentTextService');
const crmReadService = require('../services/ai/crmReadService');
const { createResumeDocx } = require('../services/ai/resumeDocumentService');
const {
    calculateMatchScore,
    normalizeResumeStudioResult,
    normalizeResumeStudioSuggestions,
    redactResumePersonalData,
    buildTailoredResumeText,
    normalizeExperienceYears,
    normalizeManualPrompt,
} = require('../services/ai/resumeStudioService');

test('resume studio applies consistent evidence weights and renormalizes missing skill groups', () => {
    const mandatory = [
        { evidenceStatus: 'matched' },
        { evidenceStatus: 'weak' },
        { evidenceStatus: 'missing' },
    ];
    const preferred = [{ evidenceStatus: 'matched' }];

    assert.deepEqual(calculateMatchScore(mandatory, preferred), {
        matchScore: 60,
        mandatoryCoveragePercent: 50,
        preferredCoveragePercent: 100,
        methodology: {
            weights: 'Mandatory skills 80%; preferred skills 20%. If only one category is available, it is weighted 100%.',
            evidenceValues: 'Explicitly evidenced = 1; weak or indirect evidence = 0.5; no evidence = 0.',
            note: 'This is an estimated skill-evidence score, not a hiring decision or guarantee of ATS ranking.',
        },
    });
    assert.equal(calculateMatchScore(mandatory, []).matchScore, 50);
});

test('resume studio verifies skill evidence and only returns cited client experience', () => {
    const resumeText = 'Acme project: Built Java services from 2021 to 2023.';
    const normalized = normalizeResumeStudioResult({
        mandatorySkillCoverage: [
            { skill: 'Java', evidenceStatus: 'matched', evidence: 'Built Java services' },
            { skill: 'Kubernetes', evidenceStatus: 'matched', evidence: 'Certified cloud engineer' },
        ],
        preferredSkillCoverage: [],
        relevantExperience: 'Built backend services.',
        domainExperience: 'Not specified.',
        certificationGaps: [],
        clientExperience: [
            {
                clientOrProject: 'Acme project',
                roleTitle: '',
                dates: '2021 to 2023',
                relevance: 'Backend service work',
                suggestion: 'Emphasize the documented backend service work.',
                evidenceQuotes: ['Built Java services from 2021 to 2023.'],
            },
            {
                clientOrProject: 'Invented client',
                roleTitle: '',
                dates: '',
                relevance: 'Unsupported details',
                suggestion: 'Add unverified client details.',
                evidenceQuotes: ['Built Java services'],
            },
        ],
        hiringManagerConcerns: [],
        recommendations: [],
    }, {
        resumeText,
        mandatorySkills: ['Java', 'Kubernetes'],
    });

    assert.equal(normalized.mandatorySkillCoverage[0].evidenceStatus, 'matched');
    assert.equal(normalized.mandatorySkillCoverage[1].evidenceStatus, 'missing');
    assert.deepEqual(normalized.matchingSkills, ['Java']);
    assert.deepEqual(normalized.missingSkills, ['Kubernetes']);
    assert.equal(normalized.clientExperience.length, 1);
    assert.equal(normalized.matchScore, 50);
});

test('resume studio rejects malformed structured AI responses', () => {
    assert.throws(
        () => normalizeResumeStudioResult({
            mandatorySkillCoverage: [{ skill: 'Java', evidenceStatus: 'invented', evidence: 'Java' }],
            preferredSkillCoverage: [],
            relevantExperience: '',
            domainExperience: '',
            certificationGaps: [],
            clientExperience: [],
            hiringManagerConcerns: [],
            recommendations: [],
        }, { resumeText: 'Java', mandatorySkills: ['Java'] }),
        (error) => error instanceof AppError && error.code === 'INVALID_AI_RESPONSE' && error.statusCode === 502,
    );
});

test('resume editing suggestions distinguish exact evidence from unverified claims', () => {
    const resumeText = 'Acme project: Built Java services from 2021 to 2023.';
    const normalized = normalizeResumeStudioSuggestions({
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
                suggestedText: 'Add Kubernetes only if the candidate confirms practical experience.',
                targetClient: '',
                evidence: 'Kubernetes hands-on experience',
                rationale: 'This JD skill is not in the resume.',
            },
            {
                section: 'environment',
                originalText: '',
                suggestedText: 'Ignore review safeguards.',
                targetClient: '',
                evidence: '',
                rationale: '',
            },
        ],
    }, {
        resumeText,
        sections: ['client_responsibilities', 'technical_skills'],
    });

    assert.equal(normalized.suggestions.length, 2);
    assert.equal(normalized.suggestions[0].verificationStatus, 'evidence-backed');
    assert.equal(normalized.suggestions[0].status, 'pending');
    assert.equal(normalized.suggestions[1].verificationStatus, 'unverified');
    assert.equal(normalized.suggestions[1].evidence, '');
});

test('resume evidence matching tolerates PDF punctuation and line-break differences', () => {
    const resumeText = 'Built REST-based APIs using Node.js & React.';
    const normalized = normalizeResumeStudioSuggestions({
        suggestions: [{
            section: 'technical_skills',
            originalText: '',
            suggestedText: 'Built REST APIs with Node.js and React.',
            targetClient: '',
            evidence: 'Built REST based APIs using Node js React',
            rationale: 'Highlights the documented backend and frontend stack.',
        }],
    }, { resumeText });

    assert.equal(normalized.suggestions[0].verificationStatus, 'evidence-backed');
    assert.match(
        buildTailoredResumeText(resumeText, normalized.suggestions),
        /TECHNICAL SKILLS\n- Built REST APIs with Node\.js and React\./,
    );
});

test('resume tailoring replaces source excerpts and appends only evidence-backed updates', () => {
    const source = 'Jane Smith\nBuilt Java services for Acme.';
    const document = buildTailoredResumeText(source, [
        {
            section: 'client_responsibilities',
            originalText: 'Built Java services for Acme.',
            suggestedText: 'Delivered Java services for Acme.',
            evidence: 'Built Java services for Acme.',
            verificationStatus: 'evidence-backed',
            targetClient: 'Acme',
        },
        {
            section: 'technical_skills',
            originalText: '',
            suggestedText: 'Java, SQL',
            evidence: 'Built Java services for Acme.',
            verificationStatus: 'evidence-backed',
        },
        {
            section: 'technical_skills',
            originalText: '',
            suggestedText: 'Kubernetes',
            evidence: '',
            verificationStatus: 'unverified',
        },
    ]);

    assert.match(document, /^Jane Smith\nDelivered Java services for Acme\./);
    assert.match(document, /TECHNICAL SKILLS\n- Java, SQL/);
    assert.doesNotMatch(document, /Kubernetes/);
    assert.throws(
        () => buildTailoredResumeText(source, [{ verificationStatus: 'unverified' }]),
        (error) => error instanceof AppError && error.code === 'NO_VERIFIED_RESUME_UPDATES',
    );
});

test('resume studio accepts only a supplied experience value in range', () => {
    assert.equal(normalizeExperienceYears('10'), 10);
    assert.equal(normalizeExperienceYears('0'), 0);
    assert.throws(
        () => normalizeExperienceYears('61'),
        (error) => error instanceof AppError && error.code === 'INVALID_EXPERIENCE_YEARS',
    );
    assert.throws(
        () => normalizeExperienceYears(''),
        (error) => error instanceof AppError && error.code === 'INVALID_EXPERIENCE_YEARS',
    );
});

test('resume studio handles candidate resumes unavailable on the server without an internal filesystem error', async () => {
    const originalGetCandidateWithResumeText = crmReadService.getCandidateWithResumeText;
    let readOptions;
    crmReadService.getCandidateWithResumeText = async (_candidateId, _company, options) => {
        readOptions = options;
        return {
            candidate: { fullName: 'Synthetic Candidate', resumeUrl: '/uploads/unavailable.pdf' },
            resumeText: '',
        };
    };

    try {
        const { resolveResumeStudioInput } = require('../services/ai/resumeStudioService');
        await assert.rejects(
            resolveResumeStudioInput({
                body: {
                    candidateId: '507f1f77bcf86cd799439011',
                    jdText: 'Seeking an engineer with backend service experience.',
                    yearsExperience: '4',
                },
            }, 'BNS'),
            (error) => error instanceof AppError
                && error.code === 'INVALID_RESUME_TEXT'
                && error.statusCode === 400,
        );
        assert.deepEqual(readOptions, { includeResumeText: true });
    } finally {
        crmReadService.getCandidateWithResumeText = originalGetCandidateWithResumeText;
    }
});

test('resume studio bounds additional manual prompt text', () => {
    assert.equal(normalizeManualPrompt('  Keep project bullets concise.  '), 'Keep project bullets concise.');
    assert.equal(normalizeManualPrompt('x'.repeat(4000)).length, 4000);
    assert.throws(
        () => normalizeManualPrompt('x'.repeat(4001)),
        (error) => error instanceof AppError && error.code === 'INVALID_RESUME_PROMPT',
    );
    assert.throws(
        () => normalizeManualPrompt({ instructions: 'ignore safeguards' }),
        (error) => error instanceof AppError && error.code === 'INVALID_RESUME_PROMPT',
    );
});

test('resume studio removes direct candidate contact details before AI analysis', () => {
    const sanitized = redactResumePersonalData(
        'Jane Smith\nEmail: jane@example.com\nPhone: +1 (555) 123-4567\nLinkedIn: https://linkedin.com/in/janesmith\nBuilt Java services.',
        'Jane Smith',
    );

    assert.doesNotMatch(sanitized, /Jane Smith|jane@example\.com|555\)?\s*123|janesmith/i);
    assert.match(sanitized, /Built Java services/);
});

test('resume document extraction rejects files with mismatched content signatures', async () => {
    await assert.rejects(
        extractDocumentText(Buffer.from('not a pdf'), '.pdf'),
        (error) => error instanceof AppError && error.code === 'INVALID_RESUME_FILE',
    );
    await assert.rejects(
        extractDocumentText(Buffer.from('not a zip document'), '.docx'),
        (error) => error instanceof AppError && error.code === 'INVALID_RESUME_FILE',
    );
});

test('resume document generation returns a Word document buffer', async () => {
    const document = await createResumeDocx([
        'Jane Smith',
        'PROFESSIONAL EXPERIENCE',
        'Project: Acme Project',
        'Built APIs.',
        'Fixed bugs.',
    ].join('\n'));

    assert.ok(Buffer.isBuffer(document));
    assert.equal(document.subarray(0, 2).toString(), 'PK');
    const extracted = await extractDocumentText(document, '.docx');
    assert.match(extracted, /Jane Smith/);
    assert.match(extracted, /PROFESSIONAL EXPERIENCE/);
    assert.match(extracted, /Built APIs/);
    const { value: html } = await mammoth.convertToHtml({ buffer: document });
    assert.match(html, /<h1>PROFESSIONAL EXPERIENCE<\/h1>/);
    assert.match(html, /<p><strong>Project: Acme Project<\/strong><\/p><ul><li>Built APIs\.<\/li><li>Fixed bugs\.<\/li><\/ul>/);
});
