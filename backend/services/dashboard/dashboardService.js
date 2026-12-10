const Candidate = require('../../models/Candidate');
const Vendor = require('../../models/Vendor');
const Submission = require('../../models/Submission');
const Training = require('../../models/Training');
const Marketing = require('../../models/Marketing');
const Mock = require('../../models/MockInterview');
const User = require('../../models/User');
const Role = require('../../models/Role');
const {
    withCompany,
    companyMatchStage,
    normalizeCompanyScope,
} = require('../../utils/companyScope');

const measuredQuery = async (name, operation) => {
    const startedAt = process.hrtime.bigint();
    try {
        return await operation();
    } finally {
        const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
        console.info(`[Dashboard DB] ${name}: ${elapsedMs.toFixed(2)}ms`);
    }
};

const getStats = async (company) => {
    const startedAt = process.hrtime.bigint();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    const monthStart = new Date(todayStart);
    monthStart.setMonth(monthStart.getMonth() - 5);
    monthStart.setDate(1);

    const submissionMatch = withCompany({}, company);
    const submissionPipeline = [];
    if (Object.keys(submissionMatch).length) submissionPipeline.push({ $match: submissionMatch });
    submissionPipeline.push({
        $facet: {
            totals: [{
                $group: {
                    _id: null,
                    totalSubmissions: { $sum: 1 },
                    interviewScheduled: { $sum: { $cond: [{ $eq: ['$status', 'Interview Scheduled'] }, 1, 0] } },
                    selectedCount: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } },
                    rejectedCount: { $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] } },
                    submittedCount: { $sum: { $cond: [{ $eq: ['$status', 'Submitted'] }, 1, 0] } },
                },
            }],
            today: [
                { $match: { submissionDate: { $gte: todayStart, $lt: todayEnd } } },
                { $count: 'total' },
            ],
            monthly: [
                { $match: { submissionDate: { $gte: monthStart } } },
                {
                    $group: {
                        _id: {
                            year: { $year: '$submissionDate' },
                            month: { $month: '$submissionDate' },
                        },
                        submissions: { $sum: 1 },
                        placements: { $sum: { $cond: [{ $eq: ['$status', 'Selected'] }, 1, 0] } },
                    },
                },
                { $sort: { '_id.year': 1, '_id.month': 1 } },
            ],
        },
    });

    const mockPipeline = [];
    const mockMatch = companyMatchStage(company);
    if (mockMatch) mockPipeline.push(mockMatch);
    mockPipeline.push({
        $group: {
            _id: null,
            totalMocks: { $sum: 1 },
            mocksPassed: { $sum: { $cond: [{ $eq: ['$status', 'Pass'] }, 1, 0] } },
            mocksFailed: { $sum: { $cond: [{ $eq: ['$status', 'Fail'] }, 1, 0] } },
            avgMockScore: { $avg: '$score' },
        },
    });

    const marketingPipeline = [];
    const marketingMatch = companyMatchStage(company);
    if (marketingMatch) marketingPipeline.push(marketingMatch);
    marketingPipeline.push({
        $group: {
            _id: null,
            total: { $sum: '$vendorSubmissionCount' },
        },
    });

    const techPipeline = [];
    const candidateMatch = companyMatchStage(company);
    if (candidateMatch) techPipeline.push(candidateMatch);
    techPipeline.push(
        { $group: { _id: '$technology', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 }
    );

    const normalizedScope = normalizeCompanyScope(company);
    let userFilter = {};
    if (normalizedScope?.mode === 'all') {
        const clauses = [];
        if (normalizedScope.companyIds.length) clauses.push({ allowedCompanyIds: { $in: normalizedScope.companyIds } });
        if (normalizedScope.companyCodes.length) clauses.push({ allowedCompanies: { $in: normalizedScope.companyCodes } });
        if (clauses.length) userFilter = { $or: clauses };
        else userFilter = { _id: null };
    } else if (normalizedScope?.companyId) {
        userFilter = { allowedCompanyIds: normalizedScope.companyId };
    } else if (normalizedScope?.companyCode) {
        userFilter = { allowedCompanies: normalizedScope.companyCode };
    }

    const [
        submissionResult,
        mockResult,
        marketingResult,
        candidateCount,
        trainingCount,
        marketingCount,
        vendorCount,
        techBreakdown,
        totalUsers,
        totalRoles,
    ] = await Promise.all([
        measuredQuery('submission facet', () => Submission.aggregate(submissionPipeline)),
        measuredQuery('mock statistics', () => Mock.aggregate(mockPipeline)),
        measuredQuery('marketing totals', () => Marketing.aggregate(marketingPipeline)),
        measuredQuery('candidate count', () => Candidate.countDocuments(withCompany({}, company))),
        measuredQuery('training count', () => Training.countDocuments(withCompany({}, company))),
        measuredQuery('marketing count', () => Marketing.countDocuments(withCompany({}, company))),
        measuredQuery('vendor count', () => Vendor.countDocuments(withCompany({}, company))),
        measuredQuery('technology breakdown', () => Candidate.aggregate(techPipeline)),
        measuredQuery('user count', () => User.countDocuments(userFilter)),
        measuredQuery('role count', () => Role.countDocuments()),
    ]);

    const submissionStats = submissionResult[0]?.totals?.[0] || {};
    const interviewScheduled = submissionStats.interviewScheduled || 0;
    const selectedCount = submissionStats.selectedCount || 0;
    const rejectedCount = submissionStats.rejectedCount || 0;
    const submittedCount = submissionStats.submittedCount || 0;
    const totalSubmissions = submissionStats.totalSubmissions || 0;
    const totalSubmissionsToday = submissionResult[0]?.today?.[0]?.total || 0;

    const mockStats = mockResult[0] || {};
    const mocksPassed = mockStats.mocksPassed || 0;
    const mocksFailed = mockStats.mocksFailed || 0;
    const totalMocks = mockStats.totalMocks || 0;
    const avgMockScore = mockStats.avgMockScore?.toFixed(1) || '0';

    const monthlyRows = new Map(
        (submissionResult[0]?.monthly || []).map((row) => [
            `${row._id.year}-${row._id.month}`,
            row,
        ])
    );
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyStats = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
        const date = new Date(todayStart);
        date.setMonth(date.getMonth() - offset);
        const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
        const row = monthlyRows.get(key);
        monthlyStats.push({
            month: monthNames[date.getMonth()],
            submissions: row?.submissions || 0,
            placements: row?.placements || 0,
        });
    }

    const distribution = [
        { name: 'Training', value: trainingCount },
        { name: 'Marketing', value: marketingCount },
        { name: 'Interviews', value: interviewScheduled },
        { name: 'Selected', value: selectedCount },
        { name: 'Rejected', value: rejectedCount },
    ].filter((item) => item.value > 0);

    const submissionBreakdown = [
        { name: 'Submitted', value: submittedCount },
        { name: 'Interviewing', value: interviewScheduled },
        { name: 'Selected', value: selectedCount },
        { name: 'Rejected', value: rejectedCount },
    ].filter((item) => item.value > 0);

    const mockPerformance = [
        { name: 'Passed', value: mocksPassed },
        { name: 'Failed', value: mocksFailed },
    ].filter((item) => item.value > 0);

    const elapsedMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    console.info(`[Dashboard Service] total: ${elapsedMs.toFixed(2)}ms`);

    return {
        totalCandidates: candidateCount,
        candidatesInTraining: trainingCount,
        candidatesInMarketing: marketingCount,
        totalSubmissionsToday,
        interviewScheduled,
        totalVendors: vendorCount,
        totalMocks,
        totalUsers,
        totalRoles,
        mocksPassed,
        mocksFailed,
        avgMockScore,
        totalSubmissions,
        selectedCount,
        rejectedCount,
        totalMarketingSubmissions: marketingResult[0]?.total || 0,
        distribution,
        submissionBreakdown,
        monthlyStats,
        techBreakdown: techBreakdown.map((item) => ({ name: item._id || 'Other', count: item.count })),
        mockPerformance,
    };
};

module.exports = { getStats };
