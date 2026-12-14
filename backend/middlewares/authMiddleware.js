const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Company = require('../models/Company');
const AppError = require('../utils/AppError');
const { COMPANIES, normalizeCompany } = require('../utils/companyScope');

// Company assignments change rarely, but protect() runs for every API request.
// A short TTL both avoids repeated round trips to a remote MongoDB cluster and
// still picks up administrative changes quickly.
const COMPANY_CACHE_TTL_MS = 30_000;
let activeCompaniesCache = null;
let activeCompaniesCacheExpiresAt = 0;
let activeCompaniesCachePromise = null;

const getActiveCompanies = async () => {
    if (activeCompaniesCache && Date.now() < activeCompaniesCacheExpiresAt) {
        return activeCompaniesCache;
    }
    if (!activeCompaniesCachePromise) {
        activeCompaniesCachePromise = Company.find({ isActive: true })
            .select('_id code')
            .lean()
            .then((companies) => {
                activeCompaniesCache = companies;
                activeCompaniesCacheExpiresAt = Date.now() + COMPANY_CACHE_TTL_MS;
                return companies;
            })
            .finally(() => {
                activeCompaniesCachePromise = null;
            });
    }
    return activeCompaniesCachePromise;
};

const validateCompanyAccess = (req) => {
    const roleName = req.user?.role?.name || req.user?.role;
    const allowedCompanies = req.user?.allowedCompanies;

    // Super Admin and Admin Team are organization-wide roles.
    if (roleName === 'Admin' || roleName === 'Admin Team') {
        return;
    }

    if (!Array.isArray(allowedCompanies) || allowedCompanies.length !== 1 || !COMPANIES.includes(allowedCompanies[0])) {
        throw new AppError('Your account must be assigned to exactly one company', 403, {}, 'COMPANY_ASSIGNMENT_REQUIRED');
    }

    const assignedCompany = allowedCompanies[0];
    if (!req.company) req.company = assignedCompany;

    if (req.company === 'ALL' || req.company !== assignedCompany) {
        throw new AppError(`Not authorized to access company ${req.company}`, 403, {}, 'COMPANY_ACCESS_DENIED');
    }
};

const validateCompanyWriteContext = (req) => {
    const isWriteRequest = !['GET', 'HEAD', 'OPTIONS'].includes(req.method);
    const requestPath = req.originalUrl?.split('?')[0];
    const globalManagementPath = ['/api/user-management', '/api/auth']
        .some((basePath) => requestPath === basePath || requestPath?.startsWith(`${basePath}/`));
    if ((!req.company || req.company === 'ALL') && isWriteRequest && !globalManagementPath) {
        throw new AppError('Select one company before creating or changing company data', 400, {}, 'COMPANY_CONTEXT_REQUIRED');
    }
};

const getOrganizationCompanySet = async () => {
    const companies = await getActiveCompanies();
    if (companies.length) {
        return {
            companyIds: companies.map((company) => company._id),
            companyCodes: companies.map((company) => company.code),
        };
    }
    return {
        companyIds: [],
        companyCodes: [...COMPANIES],
    };
};

const getUserCompanySet = async (user) => {
    const activeCompanies = await getActiveCompanies();
    const allowedCompanyIds = Array.isArray(user.allowedCompanyIds) ? user.allowedCompanyIds : [];
    const allowedCompanies = Array.isArray(user.allowedCompanies) ? user.allowedCompanies : [];
    const requestedIds = allowedCompanyIds.filter(Boolean);
    const requestedCodes = allowedCompanies.map(normalizeCompany).filter(Boolean);

    if (requestedIds.length) {
        const requestedIdStrings = new Set(requestedIds.map(String));
        const companies = activeCompanies.filter((company) => requestedIdStrings.has(String(company._id)));
        if (companies.length) {
            return {
                companyIds: companies.map((company) => company._id),
                companyCodes: companies.map((company) => company.code),
            };
        }
    }

    if (requestedCodes.length) {
        const requestedCodeSet = new Set(requestedCodes);
        const companies = activeCompanies.filter((company) => requestedCodeSet.has(company.code));
        return {
            companyIds: companies.map((company) => company._id),
            companyCodes: companies.length
                ? companies.map((company) => company.code)
                : requestedCodes,
        };
    }

    return { companyIds: [], companyCodes: [] };
};

const resolveCompanyScope = async (req) => {
    const roleName = req.user?.role?.name || req.user?.role;
    const isOrganizationAdmin = roleName === 'Admin' || roleName === 'Admin Team';
    const authorized = isOrganizationAdmin
        ? await getOrganizationCompanySet()
        : await getUserCompanySet(req.user);

    if (!authorized.companyCodes.length) {
        throw new AppError(
            'Your account has no active company assignment',
            403,
            {},
            'COMPANY_ASSIGNMENT_REQUIRED',
        );
    }

    const requested = req.company;
    if (requested === 'ALL') {
        req.companyScope = {
            mode: 'all',
            companyCode: 'ALL',
            companyId: null,
            companyIds: authorized.companyIds,
            companyCodes: authorized.companyCodes,
        };
        return;
    }

    if (!requested) {
        if (authorized.companyCodes.length === 1) {
            req.company = authorized.companyCodes[0];
        } else {
            throw new AppError(
                'Select a company before accessing company data',
                400,
                {},
                'COMPANY_CONTEXT_REQUIRED',
            );
        }
    }

    const companyCode = normalizeCompany(req.company);
    if (!companyCode || !authorized.companyCodes.includes(companyCode)) {
        throw new AppError(
            `Not authorized to access company ${req.company}`,
            403,
            {},
            'COMPANY_ACCESS_DENIED',
        );
    }

    const companyIndex = authorized.companyCodes.indexOf(companyCode);
    const companyId = authorized.companyIds[companyIndex] || null;
    req.company = companyCode;
    req.companyScope = {
        mode: 'single',
        companyCode,
        companyId,
        companyIds: companyId ? [companyId] : [],
        companyCodes: [companyCode],
    };
};

const isSelfProfileRoute = (req) => req.baseUrl === '/api/auth'
    && ['/me', '/profile'].includes(req.path);

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password').populate({
                path: 'role',
                populate: { path: 'permissions' }
            });
            if (!req.user) throw new AppError('User account no longer exists', 401, {}, 'UNAUTHORIZED');
            if (!isSelfProfileRoute(req)) {
                await resolveCompanyScope(req);
                validateCompanyWriteContext(req);
            }
            return next();
        } catch (error) {
            if (error instanceof AppError) return next(error);
            return next(new AppError('Not authorized, token failed', 401, {}, 'UNAUTHORIZED'));
        }
    }

    return next(new AppError('Not authorized, no token', 401, {}, 'UNAUTHORIZED'));
};

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role || !roles.includes(req.user.role.name)) {
            return res.status(403).json({
                success: false,
                error: `User role ${req.user?.role?.name || 'Unknown'} is not authorized to access this route`
            });
        }
        next();
    };
};

module.exports = {
    protect,
    authorize,
    validateCompanyAccess,
    resolveCompanyScope,
    validateCompanyWriteContext,
    isSelfProfileRoute,
};
