const test = require('node:test');
const assert = require('node:assert/strict');
const AppError = require('../utils/AppError');
const {
    normalizeTemplatePayload,
    requireCompany,
} = require('../services/ai/resumePromptTemplateService');

test('prompt template creation applies bounded defaults and accepts selected preferences', () => {
    const template = normalizeTemplatePayload({
        name: '  Backend role  ',
        professionalSummaryPoints: 3,
        sections: ['professional_summary', 'technical_skills'],
        isActive: false,
    });

    assert.equal(template.name, 'Backend role');
    assert.equal(template.professionalSummaryPoints, 3);
    assert.equal(template.responsibilitiesPerClient, 5);
    assert.deepEqual(template.sections, ['professional_summary', 'technical_skills']);
    assert.equal(template.isActive, false);
});

test('prompt template updates allow partial changes but reject empty or out-of-range values', () => {
    assert.deepEqual(normalizeTemplatePayload({ isActive: true }, { partial: true }), { isActive: true });
    assert.throws(
        () => normalizeTemplatePayload({}, { partial: true }),
        (error) => error instanceof AppError && error.code === 'INVALID_TEMPLATE',
    );
    assert.throws(
        () => normalizeTemplatePayload({ name: 'Invalid', professionalSummaryPoints: 20 }),
        (error) => error instanceof AppError && error.code === 'INVALID_TEMPLATE',
    );
    assert.throws(
        () => normalizeTemplatePayload({ name: 'Invalid', sections: ['unknown'] }),
        (error) => error instanceof AppError && error.code === 'INVALID_TEMPLATE',
    );
});

test('prompt templates reject missing or all-company contexts to avoid cross-company writes', () => {
    assert.equal(requireCompany('cq'), 'CQ');
    assert.throws(
        () => requireCompany('ALL'),
        (error) => error instanceof AppError && error.code === 'COMPANY_CONTEXT_REQUIRED',
    );
});
