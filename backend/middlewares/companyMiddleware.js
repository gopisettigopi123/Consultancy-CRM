const { normalizeCompany, normalizeCompanyScope } = require('../utils/companyScope');
const AppError = require('../utils/AppError');

const companyMiddleware = (req, res, next) => {
    const raw = req.query.company || req.headers['x-company'];
    if (raw === undefined) {
        req.company = null;
    } else if (String(raw).toUpperCase() === 'ALL') {
        req.company = 'ALL';
    } else {
        req.company = normalizeCompany(raw);
        if (!req.company) {
            return next(new AppError('Invalid company context', 400, {}, 'INVALID_COMPANY'));
        }
    }
    req.companyScope = normalizeCompanyScope(req.company);
    next();
};

module.exports = companyMiddleware;
