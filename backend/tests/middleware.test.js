const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const AppError = require('../utils/AppError');
const { sendData } = require('../utils/apiResponse');
const {
    normalizeCompany,
    withCompany,
    assignCompany,
    scopeAllowsCompany,
} = require('../utils/companyScope');
const { allowAccess } = require('../middlewares/permissionMiddleware');
const {
    validateCompanyAccess,
    validateCompanyWriteContext,
    isSelfProfileRoute,
} = require('../middlewares/authMiddleware');
const companyMiddleware = require('../middlewares/companyMiddleware');
const { validateBody, validateQuery } = require('../middlewares/validationMiddleware');
const errorMiddleware = require('../middlewares/errorMiddleware');

const runMiddleware = (middleware, req) => new Promise((resolve) => {
    middleware(req, {}, (error) => resolve(error));
});

const responseStub = () => ({
    statusCode: 200,
    status(code) {
        this.statusCode = code;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    },
});

test('permission middleware preserves Admin bypass and checks role permissions', async () => {
    const middleware = allowAccess({ roles: ['Marketing Team'], permissions: ['manage_submissions'] });

    assert.equal(await runMiddleware(middleware, { user: { role: { name: 'Admin' } } }), undefined);
    assert.equal(await runMiddleware(middleware, {
        user: { role: { name: 'Recruiter', permissions: [{ slug: 'manage_submissions' }] } },
    }), undefined);

    const denied = await runMiddleware(middleware, { user: { role: { name: 'Viewer', permissions: [] } } });
    assert.equal(denied.code, 'FORBIDDEN');
    assert.equal(denied.statusCode, 403);
});

test('request validation rejects server-controlled fields and invalid query limits', async () => {
    const bodyError = await runMiddleware(
        validateBody({ allowed: ['name'], required: ['name'] }),
        { body: { name: 'Example', createdBy: 'client-controlled' } },
    );
    assert.equal(bodyError.code, 'SERVER_CONTROLLED_FIELD');
    assert.deepEqual(bodyError.extra.fields, ['createdBy']);

    const queryError = await runMiddleware(
        validateQuery({ allowed: ['page', 'limit'], maxLimit: 100 }),
        { query: { page: '1', limit: '101' } },
    );
    assert.equal(queryError.code, 'INVALID_QUERY');
    assert.equal(queryError.extra.maxLimit, 100);
});

test('company helpers scope reads and override client-supplied company on writes', () => {
    assert.equal(normalizeCompany('alice'), 'ALICE');
    assert.equal(normalizeCompany('unknown'), null);
    assert.deepEqual(withCompany({ status: 'Selected' }, 'ALICE'), {
        $and: [
            { status: 'Selected' },
            { company: 'ALICE' },
        ],
    });
    assert.deepEqual(withCompany({}, 'ALICE'), { company: 'ALICE' });
    assert.deepEqual(withCompany({ status: 'Selected' }, 'ALL'), {
        $and: [
            { status: 'Selected' },
            { company: { $in: ['BNS', 'CQ', 'TB', 'ALICE'] } },
        ],
    });
    assert.deepEqual(assignCompany({ company: 'BNS', name: 'Example' }, 'CQ'), {
        name: 'Example',
        company: 'CQ',
    });

    const companyId = new mongoose.Types.ObjectId();
    const scope = {
        mode: 'single',
        companyCode: 'ALICE',
        companyId,
        companyIds: [companyId],
        companyCodes: ['ALICE'],
    };
    assert.deepEqual(assignCompany({ company: 'BNS', companyId: new mongoose.Types.ObjectId() }, scope), {
        company: 'ALICE',
        companyId,
    });
    assert.equal(scopeAllowsCompany(scope, 'ALICE', companyId), true);
    assert.equal(scopeAllowsCompany(scope, 'BNS', companyId), false);
});

test('ALL scope is constrained to the authenticated company set', () => {
    const companyId = new mongoose.Types.ObjectId();
    const scope = {
        mode: 'all',
        companyCode: 'ALL',
        companyId: null,
        companyIds: [companyId],
        companyCodes: ['ALICE'],
    };
    const filter = withCompany({ status: 'Selected' }, scope);
    assert.deepEqual(filter.$and[0], { status: 'Selected' });
    assert.deepEqual(filter.$and[1].$or[0], { companyId: { $in: [companyId] } });
    assert.deepEqual(filter.$and[1].$or[1].company, { $in: ['ALICE'] });
});

test('company access is restricted to exactly one assignment for non-admin users', () => {
    const user = { role: { name: 'Recruiter' }, allowedCompanies: ['ALICE'] };
    const request = { user, company: null };
    validateCompanyAccess(request);
    assert.equal(request.company, 'ALICE');

    assert.throws(
        () => validateCompanyAccess({ user, company: 'BNS' }),
        { code: 'COMPANY_ACCESS_DENIED', statusCode: 403 },
    );
    assert.throws(
        () => validateCompanyAccess({ user: { role: { name: 'Recruiter' } }, company: 'BNS' }),
        { code: 'COMPANY_ASSIGNMENT_REQUIRED', statusCode: 403 },
    );
    assert.throws(
        () => validateCompanyAccess({ user: { ...user, allowedCompanies: ['BNS', 'CQ'] }, company: 'BNS' }),
        { code: 'COMPANY_ASSIGNMENT_REQUIRED', statusCode: 403 },
    );
    assert.doesNotThrow(
        () => validateCompanyAccess({ user: { role: { name: 'Admin' } }, company: 'ALL' }),
    );
});

test('invalid company contexts are rejected and writes require a single company', async () => {
    const invalid = await runMiddleware(companyMiddleware, {
        query: { company: 'OTHER' },
        headers: {},
    });
    assert.equal(invalid.code, 'INVALID_COMPANY');

    assert.throws(
        () => validateCompanyWriteContext({ company: 'ALL', method: 'POST', originalUrl: '/api/candidates' }),
        { code: 'COMPANY_CONTEXT_REQUIRED', statusCode: 400 },
    );
    assert.throws(
        () => validateCompanyWriteContext({ company: null, method: 'POST', originalUrl: '/api/candidates' }),
        { code: 'COMPANY_CONTEXT_REQUIRED', statusCode: 400 },
    );
    assert.doesNotThrow(
        () => validateCompanyWriteContext({ company: 'ALL', method: 'POST', originalUrl: '/api/user-management/users' }),
    );
    assert.doesNotThrow(
        () => validateCompanyWriteContext({ company: 'ALL', method: 'GET', originalUrl: '/api/candidates' }),
    );
});

test('only authenticated self-profile endpoints skip company selection checks', () => {
    assert.equal(isSelfProfileRoute({ baseUrl: '/api/auth', path: '/me' }), true);
    assert.equal(isSelfProfileRoute({ baseUrl: '/api/auth', path: '/profile' }), true);
    assert.equal(isSelfProfileRoute({ baseUrl: '/api/auth', path: '/users' }), false);
    assert.equal(isSelfProfileRoute({ baseUrl: '/api/candidates', path: '/me' }), false);
});

test('success and application-error responses keep their established shapes', () => {
    const successResponse = responseStub();
    sendData(successResponse, [{ id: '1' }], 200, { count: 1 });
    assert.equal(successResponse.statusCode, 200);
    assert.deepEqual(successResponse.body, { success: true, count: 1, data: [{ id: '1' }] });

    const errorResponse = responseStub();
    errorMiddleware(new AppError('Invalid request', 400, { field: 'name' }, 'INVALID_FIELD_VALUE'), {}, errorResponse, () => {});
    assert.equal(errorResponse.statusCode, 400);
    assert.deepEqual(errorResponse.body, {
        success: false,
        error: 'Invalid request',
        code: 'INVALID_FIELD_VALUE',
        field: 'name',
    });
});
