const test = require('node:test');
const assert = require('node:assert/strict');
const Submission = require('../models/Submission');
const Candidate = require('../models/Candidate');
const Vendor = require('../models/Vendor');
const submissionService = require('../services/recruitment/submissionService');

const replace = (t, target, key, implementation) => {
    const original = target[key];
    target[key] = implementation;
    t.after(() => {
        target[key] = original;
    });
};

const existsQuery = (record) => ({
    select() {
        return this;
    },
    lean: async () => record,
});

test('submission creation rejects an existing company-scoped duplicate', async (t) => {
    const duplicate = {
        candidate: { fullName: 'Alex Candidate' },
        clientName: 'Example Client',
        status: 'Submitted',
    };
    let duplicateFilter;
    let createCalled = false;

    replace(t, Candidate, 'findOne', () => existsQuery({ _id: 'candidate-id' }));
    replace(t, Vendor, 'findOne', () => existsQuery({ _id: 'vendor-id' }));
    replace(t, Submission, 'findOne', (filter) => {
        duplicateFilter = filter;
        return {
            populate() {
                return this;
            },
            lean: async () => duplicate,
        };
    });
    replace(t, Submission, 'create', async () => {
        createCalled = true;
    });

    await assert.rejects(
        submissionService.create({
            candidate: 'candidate-id',
            vendor: 'vendor-id',
            clientName: 'Example Client',
        }, 'CQ'),
        (error) => error.statusCode === 409 && error.extra.duplicate === true,
    );

    assert.equal(duplicateFilter.$and[0].$or[1].clientName.$regex, '^Example Client$');
    assert.equal(createCalled, false);
});

test('forced duplicate submission only accepts permitted fields and uses active company', async (t) => {
    let submittedPayload;
    let candidateFilter;
    let vendorFilter;
    let duplicateLookup = false;

    replace(t, Candidate, 'findOne', (filter) => {
        candidateFilter = filter;
        return existsQuery({ _id: 'candidate-id' });
    });
    replace(t, Vendor, 'findOne', (filter) => {
        vendorFilter = filter;
        return existsQuery({ _id: 'vendor-id' });
    });
    replace(t, Submission, 'findOne', () => {
        duplicateLookup = true;
        throw new Error('forced creation should skip duplicate lookup');
    });
    replace(t, Submission, 'create', async (payload) => {
        submittedPayload = payload;
        return payload;
    });

    await submissionService.create({
        candidate: 'candidate-id',
        vendor: 'vendor-id',
        clientName: 'Example Client',
        rate: '85',
        company: 'BNS',
        forceCreate: true,
        createdBy: 'untrusted-user',
        unexpected: true,
    }, 'ALICE');

    assert.equal(duplicateLookup, false);
    assert.equal(submittedPayload.company, 'ALICE');
    assert.equal(submittedPayload.rate, 85);
    assert.equal(submittedPayload.forceCreate, undefined);
    assert.equal(submittedPayload.createdBy, undefined);
    assert.equal(submittedPayload.unexpected, undefined);
    assert.equal(candidateFilter.$and[1].company, 'ALICE');
    assert.equal(vendorFilter.$and[1].company, 'ALICE');
});

test('submission updates reject cross-company relationship replacements', async (t) => {
    let updateCalled = false;
    replace(t, Candidate, 'findOne', () => existsQuery(null));
    replace(t, Submission, 'findOneAndUpdate', async () => {
        updateCalled = true;
    });

    await assert.rejects(
        submissionService.update('submission-id', { candidate: 'candidate-id' }, 'ALICE'),
        (error) => error.statusCode === 400 && error.message.includes('Candidate'),
    );
    assert.equal(updateCalled, false);
});
