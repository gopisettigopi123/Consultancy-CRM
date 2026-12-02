const Candidate = require('../models/Candidate');
const Vendor = require('../models/Vendor');
const Submission = require('../models/Submission');
const Training = require('../models/Training');
const Marketing = require('../models/Marketing');
const Mock = require('../models/MockInterview');
const User = require('../models/User');
const Role = require('../models/Role');
const { withCompany, companyMatchStage } = require('../utils/companyScope');

const count = (Model, filter, company) => Model.countDocuments(withCompany(filter, company));

const getStats = async (company) => {
    const totalCandidates = await count(Candidate, {}, company);
    const candidatesInTraining = await count(Training, {}, company);
    const candidatesInMarketing = await count(Marketing, {}, company);

    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const totalSubmissionsToday = await count(Submission, {
        submissionDate: { $gte: start, $lt: end },
    }, company);

    const interviewScheduled = await count(Submission, { status: 'Interview Scheduled' }, company);
    const selectedCount = await count(Submission, { status: 'Selected' }, company);
    const rejectedCount = await count(Submission, { status: 'Rejected' }, company);
    const totalSubmissions = await count(Submission, {}, company);
    const submittedCount = await count(Submission, { status: 'Submitted' }, company);
    const totalVendors = await count(Vendor, {}, company);
    const totalMocks = await count(Mock, {}, company);
    const mocksPassed = await count(Mock, { status: 'Pass' }, company);
    const mocksFailed = await count(Mock, { status: 'Fail' }, company);

    const mockMatch = companyMatchStage(company);
    const avgPipeline = [];
    if (mockMatch) avgPipeline.push(mockMatch);
    avgPipeline.push({ $group: { _id: null, average: { $avg: '$score' } } });
    const avgMockScore = await Mock.aggregate(avgPipeline);

    const marketingPipeline = [];
    const marketingMatch = companyMatchStage(company);
    if (marketingMatch) marketingPipeline.push(marketingMatch);
    marketingPipeline.push({ $group: { _id: null, total: { $sum: '$vendorSubmissionCount' } } });
    const totalMarketingSubmissions = await Marketing.aggregate(marketingPipeline);

    const totalUsers = await User.countDocuments();
    const totalRoles = await Role.countDocuments();

    const techPipeline = [];
    const candidateMatch = companyMatchStage(company);
    if (candidateMatch) techPipeline.push(candidateMatch);
    techPipeline.push(
        { $group: { _id: '$technology', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 }
    );
    const techBreakdown = await Candidate.aggregate(techPipeline);

    const distribution = [
        { name: 'Training', value: candidatesInTraining },
        { name: 'Marketing', value: candidatesInMarketing },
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

    const monthlyStats = [
        { month: 'Oct', submissions: 15, placements: 2 },
        { month: 'Nov', submissions: 22, placements: 4 },
        { month: 'Dec', submissions: 18, placements: 3 },
        { month: 'Jan', submissions: 28, placements: 5 },
        { month: 'Feb', submissions: 35, placements: 6 },
        { month: 'Mar', submissions: totalSubmissions, placements: selectedCount },
    ];

    const mockPerformance = [
        { name: 'Passed', value: mocksPassed },
        { name: 'Failed', value: mocksFailed },
    ].filter((item) => item.value > 0);

    return {
        totalCandidates,
        candidatesInTraining,
        candidatesInMarketing,
        totalSubmissionsToday,
        interviewScheduled,
        totalVendors,
        totalMocks,
        totalUsers,
        totalRoles,
        mocksPassed,
        mocksFailed,
        avgMockScore: avgMockScore[0]?.average?.toFixed(1) || '0',
        totalSubmissions,
        selectedCount,
        rejectedCount,
        totalMarketingSubmissions: totalMarketingSubmissions[0]?.total || 0,
        distribution,
        submissionBreakdown,
        monthlyStats,
        techBreakdown: techBreakdown.map((item) => ({ name: item._id || 'Other', count: item.count })),
        mockPerformance,
    };
};

module.exports = { getStats };
