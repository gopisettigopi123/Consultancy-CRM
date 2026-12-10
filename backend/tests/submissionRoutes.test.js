const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const companyMiddleware = require('../middlewares/companyMiddleware');
const errorMiddleware = require('../middlewares/errorMiddleware');
const submissionService = require('../services/recruitment/submissionService');

const originalProtect = authMiddleware.protect;
authMiddleware.protect = (req, res, next) => {
    req.user = { _id: 'admin-id', role: { name: 'Admin', permissions: [] } };
    next();
};
const submissionRoutes = require('../routes/submissionRoutes');
authMiddleware.protect = originalProtect;

const app = express();
app.use(express.json());
app.use(companyMiddleware);
app.use('/api/submissions', submissionRoutes);
app.use(errorMiddleware);

test('submission routes preserve validation errors and create response contract without a database', async (t) => {
    const originalCreate = submissionService.create;
    let received;
    submissionService.create = async (body, company) => {
        received = { body, company };
        return { _id: 'submission-id', candidate: body.candidate };
    };

    const server = app.listen(0, '127.0.0.1');
    t.after(async () => {
        submissionService.create = originalCreate;
        await new Promise((resolve, reject) => {
            server.close((error) => error ? reject(error) : resolve());
        });
    });
    await new Promise((resolve) => server.once('listening', resolve));
    const baseUrl = `http://127.0.0.1:${server.address().port}/api/submissions`;

    const invalidQueryResponse = await fetch(`${baseUrl}?unexpected=true`);
    assert.equal(invalidQueryResponse.status, 400);
    assert.deepEqual(await invalidQueryResponse.json(), {
        success: false,
        error: 'Unknown query parameters: unexpected',
        code: 'INVALID_QUERY',
        fields: ['unexpected'],
    });

    const invalidBodyResponse = await fetch(baseUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
            candidate: 'not-an-object-id',
            vendor: '507f1f77bcf86cd799439011',
            clientName: 'Example Client',
        }),
    });
    assert.equal(invalidBodyResponse.status, 400);
    assert.equal((await invalidBodyResponse.json()).code, 'INVALID_FIELD_VALUE');

    const createResponse = await fetch(baseUrl, {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            'x-company': 'ALICE',
        },
        body: JSON.stringify({
            candidate: '507f1f77bcf86cd799439012',
            vendor: '507f1f77bcf86cd799439011',
            clientName: 'Example Client',
            company: 'BNS',
        }),
    });
    assert.equal(createResponse.status, 201);
    assert.deepEqual(await createResponse.json(), {
        success: true,
        data: {
            _id: 'submission-id',
            candidate: '507f1f77bcf86cd799439012',
        },
    });
    assert.equal(received.company.companyCode, 'ALICE');
    assert.equal(received.body.company, 'BNS');
});
