require('dotenv').config();

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Company = require('../models/Company');
const { COMPANIES } = require('../utils/companyScope');

const args = new Set(process.argv.slice(2));
const apply = args.has('--apply');
const createIndexes = args.has('--create-indexes');
const dropLegacyIndexArg = args.has('--drop-legacy-indexes');

if (apply && process.env.CONFIRM_COMPANY_MIGRATION !== 'YES') {
    throw new Error('Set CONFIRM_COMPANY_MIGRATION=YES to apply this migration.');
}
if ((createIndexes || dropLegacyIndexArg) && !apply) {
    throw new Error('--create-indexes and --drop-legacy-indexes require --apply.');
}

const report = {
    mode: apply ? 'apply' : 'dry-run',
    startedAt: new Date().toISOString(),
    companies: {},
    collections: {},
    unresolved: [],
    mismatches: [],
    warnings: [],
};

const collectionNames = [
    'candidates',
    'vendors',
    'trainings',
    'marketings',
    'submissions',
    'candidatepayments',
    'employees',
    'attendances',
    'payrolls',
    'interviewevents',
    'jobrequirements',
    'mockinterviews',
    'aiusages',
    'aianalysishistories',
    'resumeprompttemplates',
    'automationexecutions',
    'activitylogs',
];

const directCompanyCollections = new Set([
    'candidates',
    'vendors',
    'trainings',
    'marketings',
    'submissions',
    'candidatepayments',
    'employees',
    'attendances',
    'payrolls',
    'interviewevents',
    'jobrequirements',
    'mockinterviews',
    'aiusages',
    'aianalysishistories',
    'resumeprompttemplates',
    'automationexecutions',
]);

const addUnresolved = (collection, record, reason) => {
    report.unresolved.push({
        collection,
        recordId: String(record._id),
        reason,
    });
};

const addMismatch = (collection, record, reason, parentId) => {
    report.mismatches.push({
        collection,
        recordId: String(record._id),
        parentId: parentId ? String(parentId) : null,
        reason,
    });
};

const resolveCompanyCode = (companyId, companyMapById) => {
    const entry = companyMapById.get(String(companyId));
    return entry?.code || null;
};

const resolveCompanyId = (companyCode, companyMapByCode) => {
    return companyMapByCode.get(companyCode)?._id || null;
};

const bulkUpdate = async (collection, operations) => {
    if (!apply || !operations.length) return;
    await collection.bulkWrite(operations, { ordered: false });
};

const parentCompanyMatches = (record, parent, companyMapByCode) => {
    if (!parent) return true;
    const recordCompanyId = record.companyId || null;
    const recordCompanyCode = record.company || null;
    const parentCompanyId = parent.companyId || null;
    const parentCompanyCode = parent.company || null;

    if (recordCompanyId && parentCompanyId) {
        return String(recordCompanyId) === String(parentCompanyId);
    }
    if (recordCompanyId && COMPANIES.includes(parentCompanyCode)) {
        return String(recordCompanyId) === String(resolveCompanyId(parentCompanyCode, companyMapByCode));
    }
    if (recordCompanyCode && parentCompanyId) {
        return String(resolveCompanyId(recordCompanyCode, companyMapByCode)) === String(parentCompanyId);
    }
    if (recordCompanyCode && parentCompanyCode) {
        return recordCompanyCode === parentCompanyCode;
    }
    return true;
};

const backfillCollection = async ({
    db,
    collectionName,
    companyMapByCode,
    companyMapById,
    parentMap,
}) => {
    const collection = db.collection(collectionName);
    const cursor = collection.find({});
    const operations = [];
    let inspected = 0;
    let assigned = 0;
    let derived = 0;
    let alreadyAssigned = 0;

    for await (const record of cursor) {
        inspected += 1;
        let companyId = record.companyId || null;
        let companyCode = record.company || null;

        if (companyId) {
            const mappedCode = resolveCompanyCode(companyId, companyMapById);
            if (!mappedCode) {
                addUnresolved(collectionName, record, 'companyId does not resolve to Company');
                continue;
            }
            if (companyCode && COMPANIES.includes(companyCode) && mappedCode !== companyCode) {
                addMismatch(collectionName, record, 'companyId and company code disagree');
                continue;
            }
            alreadyAssigned += 1;
            continue;
        }

        if (directCompanyCollections.has(collectionName) && COMPANIES.includes(companyCode)) {
            companyId = resolveCompanyId(companyCode, companyMapByCode);
            if (parentMap?.has(collectionName)) {
                const parent = parentMap.get(collectionName)(record);
                if (parent && !parentCompanyMatches({ companyId, company: companyCode }, parent, companyMapByCode)) {
                    addMismatch(collectionName, record, 'record company disagrees with parent company');
                    continue;
                }
            }
            assigned += 1;
        } else if (parentMap?.has(collectionName)) {
            const parent = parentMap.get(collectionName)(record);
            const parentCompanyId = parent?.companyId || null;
            const parentCompanyCode = parent?.company || null;
            if (parentCompanyId) {
                companyId = parentCompanyId;
                derived += 1;
            } else if (COMPANIES.includes(parentCompanyCode)) {
                companyId = resolveCompanyId(parentCompanyCode, companyMapByCode);
                derived += 1;
            } else {
                addUnresolved(collectionName, record, 'parent company is missing or invalid');
                continue;
            }
        } else {
            addUnresolved(collectionName, record, 'company is missing or invalid');
            continue;
        }

        if (!companyId) {
            addUnresolved(collectionName, record, 'companyId could not be resolved');
            continue;
        }

        operations.push({
            updateOne: {
                filter: { _id: record._id },
                update: {
                    $set: {
                        companyId,
                        company: companyCode || resolveCompanyCode(companyId, companyMapById),
                    },
                },
            },
        });
    }

    await bulkUpdate(collection, operations);
    report.collections[collectionName] = {
        inspected,
        assigned,
        derived,
        alreadyAssigned,
        updatesPrepared: operations.length,
    };
};

const buildParentMap = async (db, companyMapByCode) => {
    const parentMap = new Map();
    const candidateCollection = db.collection('candidates');
    const vendorCollection = db.collection('vendors');
    const employeeCollection = db.collection('employees');
    const userCollection = db.collection('users');

    const [candidates, vendors, employees, users] = await Promise.all([
        candidateCollection.find({}).toArray(),
        vendorCollection.find({}).toArray(),
        employeeCollection.find({}).toArray(),
        userCollection.find({}).toArray(),
    ]);

    const candidateById = new Map(candidates.map((record) => [String(record._id), record]));
    const vendorById = new Map(vendors.map((record) => [String(record._id), record]));
    const employeeById = new Map(employees.map((record) => [String(record._id), record]));
    const userById = new Map(users.map((record) => [String(record._id), record]));
    const companyIdentity = (record) => {
        if (!record) return null;
        if (record.companyId) return String(record.companyId);
        if (COMPANIES.includes(record.company)) {
            return String(resolveCompanyId(record.company, companyMapByCode));
        }
        return null;
    };

    for (const collectionName of ['trainings', 'marketings', 'mockinterviews']) {
        parentMap.set(collectionName, (record) => candidateById.get(String(record.candidate)));
    }
    parentMap.set('submissions', (record) => {
        const candidate = candidateById.get(String(record.candidate));
        const vendor = vendorById.get(String(record.vendor));
        const candidateCompany = companyIdentity(candidate);
        const vendorCompany = companyIdentity(vendor);
        if (candidateCompany && vendorCompany && candidateCompany !== vendorCompany) {
            addMismatch('submissions', record, 'candidate and vendor belong to different companies', record.candidate);
            return null;
        }
        return candidate || vendor;
    });
    for (const collectionName of ['attendances', 'payrolls']) {
        parentMap.set(collectionName, (record) => employeeById.get(String(record.employee)));
    }
    parentMap.set('candidatepayments', (record) => {
        const candidate = candidateById.get(String(record.candidate));
        const employee = employeeById.get(String(record.employee));
        const candidateCompany = companyIdentity(candidate);
        const employeeCompany = companyIdentity(employee);
        if (candidateCompany && employeeCompany && candidateCompany !== employeeCompany) {
            addMismatch('candidatepayments', record, 'candidate and employee belong to different companies', record.candidate);
            return null;
        }
        return candidate || employee;
    });
    parentMap.set('jobrequirements', (record) => vendorById.get(String(record.vendor)));
    parentMap.set('interviewevents', (record) => candidateById.get(String(record.candidate)));
    parentMap.set('activitylogs', (record) => {
        const user = userById.get(String(record.user));
        if (!user) return null;
        if (Array.isArray(user.allowedCompanyIds) && user.allowedCompanyIds.length === 1) {
            return { companyId: user.allowedCompanyIds[0] };
        }
        if (Array.isArray(user.allowedCompanies) && user.allowedCompanies.length === 1) {
            return { company: user.allowedCompanies[0] };
        }
        return null;
    });

    return parentMap;
};

const backfillUsers = async (db, companyMapByCode) => {
    const collection = db.collection('users');
    const cursor = collection.find({
        $or: [
            { allowedCompanyIds: { $exists: false } },
            { allowedCompanyIds: { $size: 0 } },
        ],
    });
    const operations = [];
    let inspected = 0;

    for await (const user of cursor) {
        inspected += 1;
        const allowedCompanies = Array.isArray(user.allowedCompanies)
            ? user.allowedCompanies.filter((code) => COMPANIES.includes(code))
            : [];
        const allowedCompanyIds = allowedCompanies
            .map((code) => resolveCompanyId(code, companyMapByCode))
            .filter(Boolean);
        if (!allowedCompanyIds.length) {
            addUnresolved('users', user, 'allowedCompanies is missing or invalid');
            continue;
        }
        operations.push({
            updateOne: {
                filter: { _id: user._id },
                update: { $set: { allowedCompanyIds } },
            },
        });
    }

    await bulkUpdate(collection, operations);
    report.collections.users = {
        inspected,
        updatesPrepared: operations.length,
    };
};

const backfillAutomationRules = async (db, companyMapByCode) => {
    const collection = db.collection('automationrules');
    const cursor = collection.find({
        $or: [
            { scope: { $exists: false } },
            { companyId: { $exists: false } },
            { companyId: null },
        ],
    });
    const operations = [];
    let inspected = 0;

    for await (const rule of cursor) {
        inspected += 1;
        if (rule.company === 'ALL' || rule.scope === 'global') {
            operations.push({
                updateOne: {
                    filter: { _id: rule._id },
                    update: {
                        $set: {
                            scope: 'global',
                            companyId: null,
                        },
                    },
                },
            });
            continue;
        }
        const companyId = resolveCompanyId(rule.company, companyMapByCode);
        if (!companyId) {
            addUnresolved('automationrules', rule, 'company is missing or invalid');
            continue;
        }
        operations.push({
            updateOne: {
                filter: { _id: rule._id },
                update: {
                    $set: {
                        scope: 'company',
                        companyId,
                    },
                },
            },
        });
    }

    await bulkUpdate(collection, operations);
    report.collections.automationrules = {
        inspected,
        updatesPrepared: operations.length,
    };
};

const createMigrationIndexes = async (db) => {
    const indexes = [
        ['candidates', { companyId: 1, email: 1 }, { unique: true }],
        ['employees', { companyId: 1, employeeId: 1 }, { unique: true }],
        ['employees', { companyId: 1, email: 1 }, { unique: true }],
        ['payrolls', { companyId: 1, paymentId: 1 }, { unique: true }],
        ['jobrequirements', { companyId: 1, requirementCode: 1 }, { unique: true }],
        ['submissions', { companyId: 1, status: 1, submissionDate: -1 }, {}],
        ['attendances', { companyId: 1, employee: 1, date: 1 }, {}],
        ['activitylogs', { companyId: 1, timestamp: -1 }, {}],
    ];
    for (const [collectionName, keys, options] of indexes) {
        await db.collection(collectionName).createIndex(keys, options);
    }
};

const dropLegacyIndexes = async (db) => {
    const legacyIndexes = [
        ['candidates', 'email_1'],
        ['employees', 'employeeId_1'],
        ['employees', 'email_1'],
        ['payrolls', 'paymentId_1'],
        ['jobrequirements', 'requirementCode_1'],
    ];
    for (const [collectionName, indexName] of legacyIndexes) {
        try {
            await db.collection(collectionName).dropIndex(indexName);
        } catch (error) {
            if (error.codeName !== 'IndexNotFound') throw error;
        }
    }
};

const writeReport = () => {
    report.completedAt = new Date().toISOString();
    const reportDirectory = path.join(__dirname, 'migration-reports');
    fs.mkdirSync(reportDirectory, { recursive: true });
    const reportPath = path.join(reportDirectory, `company-scope-${Date.now()}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`Migration report: ${reportPath}`);
};

const run = async () => {
    await connectDB();
    const db = mongoose.connection.db;

    const companyMapByCode = new Map();
    const companyMapById = new Map();

    for (const code of COMPANIES) {
        let company = await Company.findOne({ code }).lean();
        if (!company && apply) {
            company = await Company.create({ code, name: code, isActive: true });
            company = company.toObject();
        }
        if (!company && !apply) {
            company = {
                _id: new mongoose.Types.ObjectId(),
                code,
                name: code,
                isActive: true,
            };
        }
        if (company) {
            companyMapByCode.set(code, company);
            companyMapById.set(String(company._id), company);
        }
        report.companies[code] = company ? 'present' : 'missing';
    }

    if (apply && createIndexes) {
        await createMigrationIndexes(db);
    }
    if (apply && dropLegacyIndexArg) {
        await dropLegacyIndexes(db);
    }

    const parentMap = await buildParentMap(db, companyMapByCode);
    await backfillUsers(db, companyMapByCode);
    await backfillAutomationRules(db, companyMapByCode);

    for (const collectionName of collectionNames) {
        await backfillCollection({
            db,
            collectionName,
            companyMapByCode,
            companyMapById,
            parentMap,
        });
    }

    writeReport();
    await mongoose.disconnect();
};

run().catch(async (error) => {
    console.error(error);
    writeReport();
    await mongoose.disconnect();
    process.exitCode = 1;
});
