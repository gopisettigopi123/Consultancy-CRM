const test = require('node:test');
const assert = require('node:assert/strict');
const InterviewEvent = require('../models/InterviewEvent');
const Candidate = require('../models/Candidate');
const activityService = require('../services/dashboard/activityService');

const activityCalls = [];
const originalRecordActivity = activityService.recordActivity;
activityService.recordActivity = async (...args) => {
    activityCalls.push(args);
};
const interviewService = require('../services/recruitment/interviewService');
activityService.recordActivity = originalRecordActivity;

const replace = (t, target, key, implementation) => {
    const original = target[key];
    target[key] = implementation;
    t.after(() => {
        target[key] = original;
    });
};

test('interview scheduling validates company ownership, ignores body company and records activity', async (t) => {
    let candidateFilter;
    let createdPayload;
    activityCalls.length = 0;

    replace(t, Candidate, 'findOne', (filter) => {
        candidateFilter = filter;
        return {
            select() {
                return this;
            },
            lean: async () => ({ _id: 'candidate-id' }),
        };
    });
    replace(t, InterviewEvent, 'create', async (payload) => {
        createdPayload = payload;
        return { ...payload, _id: 'interview-id' };
    });

    const scheduled = await interviewService.create({
        candidate: 'candidate-id',
        candidateName: 'Alex Candidate',
        clientName: 'Example Client',
        interviewDate: '2026-12-10T10:00:00.000Z',
        round: 'Technical',
        company: 'BNS',
    }, 'ALICE', 'user-id');

    assert.equal(scheduled._id, 'interview-id');
    assert.equal(createdPayload.company, 'ALICE');
    assert.equal(createdPayload.interviewDate, '2026-12-10T10:00:00.000Z');
    assert.equal(candidateFilter.$and[1].company, 'ALICE');
    assert.deepEqual(activityCalls, [[
        'user-id',
        'SCHEDULED_INTERVIEW',
        'Scheduled Technical interview for Alex Candidate (Example Client)',
    ]]);
});
