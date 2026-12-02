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

    if (!req.company) {
        throw new AppError('Company context header is required', 403, {}, 'COMPANY_CONTEXT_REQUIRED');
    }

    if (req.company === 'ALL') {
        if (allowedCompanies === undefined || allowedCompanies === null) {
            return;
        }
        if (!Array.isArray(allowedCompanies) || allowedCompanies.length !== COMPANIES.length) {
            throw new AppError('Not authorized to access all companies', 403, {}, 'COMPANY_ACCESS_DENIED');
        }
        return;
    }

    if (allowedCompanies === undefined || allowedCompanies === null) return;
    if (!Array.isArray(allowedCompanies) || !allowedCompanies.includes(req.company)) {
        throw new AppError(`Not authorized to access company ${req.company}`, 403, {}, 'COMPANY_ACCESS_DENIED');
    }
};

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
            validateCompanyAccess(req);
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

module.exports = { protect, authorize };
