const COMPANIES = ['BNS', 'CQ', 'TB', 'ALICE'];

const normalizeCompany = (value) => {
    if (value === undefined || value === null || value === '' || value === 'ALL') return null;
    const company = String(value).toUpperCase();
    return COMPANIES.includes(company) ? company : null;
};

const withCompany = (query = {}, company) => {
    const normalized = normalizeCompany(company);
    const base = query && Object.keys(query).length ? query : {};
    if (!normalized) return base;

    if (!Object.keys(base).length) return { company: normalized };
    return { $and: [base, { company: normalized }] };
};

const companyMatchStage = (company) => {
    const filter = withCompany({}, company);
    if (!Object.keys(filter).length) return null;
    return { $match: filter };
};

const assignCompany = (payload, company) => {
    const active = normalizeCompany(company);
    if (payload.company !== undefined) delete payload.company;
    if (active) payload.company = active;
    return payload;
};

module.exports = {
    COMPANIES,
    normalizeCompany,
    withCompany,
    companyMatchStage,
    assignCompany,
};
