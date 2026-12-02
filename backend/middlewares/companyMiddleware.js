const { normalizeCompany } = require('../utils/companyScope');

const companyMiddleware = (req, res, next) => {
    const raw = req.query.company || req.headers['x-company'];
    if (raw === 'ALL') req.company = 'ALL';
    else req.company = normalizeCompany(raw);
    next();
};

module.exports = companyMiddleware;
