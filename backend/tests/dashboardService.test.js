const test = require('node:test');
const assert = require('node:assert/strict');
const Candidate = require('../models/Candidate');
const Vendor = require('../models/Vendor');
const Submission = require('../models/Submission');
const Training = require('../models/Training');
const Marketing = require('../models/Marketing');
const Mock = require('../models/MockInterview');
const User = require('../models/User');
const Role = require('../models/Role');
const dashboardService = require('../services/dashboard/dashboardService');

const replace = (t, target, key, implementation) => {
    const original = target[key];
    target[key] = implementation;
    t.after(() => {
        target[key] = original;
    });
};

test('dashboard calculations preserve response fields and apply company filters to company-owned records', async (t) => {
    const pipelines = {};
    const filters = {};
    replace(t, console, 'info', () => {});
    replace(t, Submission, 'aggregate', async (pipeline) => {
        pipelines.submissions = pipeline;
        return [{
            totals: [{
                totalSubmissions: 12,
                interviewScheduled: 4,
                selectedCount: 3,
                rejectedCount: 2,
                submittedCount: 3,
            }],
            today: [{ total: 2 }],
            monthly: [],
        }];
    });
    replace(t, Mock, 'aggregate', async (pipeline) => {
        pipelines.mocks = pipeline;
        return [{ totalMocks: 5, mocksPassed: 3, mocksFailed: 2, avgMockScore: 8.25 }];
    });
    replace(t, Marketing, 'aggregate', async (pipeline) => {
        pipelines.marketing = pipeline;
        return [{ total: 9 }];
    });
    replace(t, Candidate, 'countDocuments', async (filter) => {
        filters.candidates = filter;
        return 20;
    });
    replace(t, Training, 'countDocuments', async (filter) => {
        filters.training = filter;
        return 6;
    });
    replace(t, Marketing, 'countDocuments', async (filter) => {
        filters.marketing = filter;
        return 7;
    });
    replace(t, Vendor, 'countDocuments', async (filter) => {
        filters.vendors = filter;
        return 8;
    });
    replace(t, Candidate, 'aggregate', async (pipeline) => {
        pipelines.technologies = pipeline;
        return [{ _id: 'Java', count: 11 }, { _id: null, count: 3 }];
    });
    replace(t, User, 'countDocuments', async (filter) => {
        filters.users = filter;
        return 4;
    });
    replace(t, Role, 'countDocuments', async () => 5);

    const stats = await dashboardService.getStats('ALICE');

    assert.equal(stats.totalCandidates, 20);
    assert.equal(stats.totalSubmissions, 12);
    assert.equal(stats.totalSubmissionsToday, 2);
    assert.equal(stats.interviewScheduled, 4);
    assert.equal(stats.totalMarketingSubmissions, 9);
    assert.equal(stats.avgMockScore, '8.3');
    assert.equal(stats.totalUsers, 4);
    assert.equal(stats.totalRoles, 5);
    assert.equal(stats.monthlyStats.length, 6);
    assert.deepEqual(stats.techBreakdown, [{ name: 'Java', count: 11 }, { name: 'Other', count: 3 }]);
    assert.deepEqual(stats.submissionBreakdown, [
        { name: 'Submitted', value: 3 },
        { name: 'Interviewing', value: 4 },
        { name: 'Selected', value: 3 },
        { name: 'Rejected', value: 2 },
    ]);

    for (const name of ['submissions', 'mocks', 'marketing', 'technologies']) {
        assert.deepEqual(pipelines[name][0], {
            $match: { company: 'ALICE' },
        });
    }
    for (const name of ['candidates', 'training', 'marketing', 'vendors']) {
        assert.equal(filters[name].company, 'ALICE');
    }
    assert.deepEqual(filters.users, { allowedCompanies: 'ALICE' });
});
