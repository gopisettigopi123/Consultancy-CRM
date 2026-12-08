const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { COMPANIES } = require('../utils/companyScope');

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
                validateCompanyAccess(req);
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
    validateCompanyWriteContext,
    isSelfProfileRoute,
};
