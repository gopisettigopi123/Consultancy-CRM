const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const companyMiddleware = require('../middlewares/companyMiddleware');
const errorMiddleware = require('../middlewares/errorMiddleware');
const interviewService = require('../services/recruitment/interviewService');

const originalProtect = authMiddleware.protect;
authMiddleware.protect = (req, res, next) => {
    req.user = { _id: 'admin-id', role: { name: 'Admin', permissions: [] } };
    next();
};
const interviewRoutes = require('../routes/interviewRoutes');
authMiddleware.protect = originalProtect;

const app = express();
app.use(express.json());
app.use(companyMiddleware);
app.use('/api/interviews', interviewRoutes);
app.use(errorMiddleware);

test('interview routes validate scheduling input and retain the established success response', async (t) => {
    const originalCreate = interviewService.create;
    let received;
    interviewService.create = async (body, company, userId) => {
        received = { body, company, userId };
        return { _id: 'interview-id', candidateName: body.candidateName };
    };

    const server = app.listen(0, '127.0.0.1');
    t.after(async () => {
        interviewService.create = originalCreate;
        await new Promise((resolve, reject) => {
            server.close((error) => error ? reject(error) : resolve());
        });
    });
    await new Promise((resolve) => server.once('listening', resolve));
    const url = `http://127.0.0.1:${server.address().port}/api/interviews`;

    const invalidResponse = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ candidateName: 'Alex Candidate' }),
    });
    assert.equal(invalidResponse.status, 400);
    assert.deepEqual(await invalidResponse.json(), {
        success: false,
        error: 'Missing required fields: clientName, interviewDate',
        code: 'MISSING_FIELDS',
        fields: ['clientName', 'interviewDate'],
    });

    const createResponse = await fetch(url, {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            'x-company': 'ALICE',
        },
        body: JSON.stringify({
            candidateName: 'Alex Candidate',
            clientName: 'Example Client',
            interviewDate: '2026-12-10T10:00:00.000Z',
            company: 'BNS',
        }),
    });
    assert.equal(createResponse.status, 201);
    assert.deepEqual(await createResponse.json(), {
        success: true,
        data: { _id: 'interview-id', candidateName: 'Alex Candidate' },
    });
    assert.equal(received.company.companyCode, 'ALICE');
    assert.equal(received.userId, 'admin-id');
});
