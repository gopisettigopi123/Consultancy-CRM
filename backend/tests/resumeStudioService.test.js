const test = require('node:test');
const assert = require('node:assert/strict');
const AppError = require('../utils/AppError');
const { extractDocumentText } = require('../services/documentTextService');
const {
    calculateMatchScore,
    normalizeResumeStudioResult,
    normalizeResumeStudioSuggestions,
    redactResumePersonalData,
    applyApprovedSuggestions,
} = require('../services/resumeStudioService');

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

test('temporary match recalculation requires recruiter-confirmed accepted changes', () => {
    const baseResume = 'Built Java services.';
    const approved = [{
        section: 'client_responsibilities',
        targetClient: 'Acme project',
        suggestedText: 'Built and maintained Java services for the Acme project.',
        status: 'accepted',
        recruiterConfirmed: true,
    }];
    const augmented = applyApprovedSuggestions(baseResume, JSON.stringify(approved));

    assert.match(augmented, /Recruiter-confirmed draft additions/);
    assert.match(augmented, /Built and maintained Java services/);
    assert.throws(
        () => applyApprovedSuggestions(baseResume, [{ ...approved[0], recruiterConfirmed: false }]),
        (error) => error instanceof AppError && error.code === 'UNCONFIRMED_RESUME_CHANGES',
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
