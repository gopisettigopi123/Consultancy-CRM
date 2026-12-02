const COMPANIES = ['BNS', 'CQ', 'TB', 'ALICE'];

const normalizeCompany = (value) => {
    if (value === undefined || value === null || value === '' || value === 'ALL') return null;
    const company = String(value).toUpperCase();
    return COMPANIES.includes(company) ? company : null;
};

/**
 * Records created before company tagging have no company field.
 * Those rows stay visible. Rows tagged with a company show only for that company.
 */
const withCompany = (query = {}, company) => {
    const normalized = normalizeCompany(company);
    const base = query && Object.keys(query).length ? query : {};
    if (!normalized) return base;

    const clause = {
        $or: [
            { company: normalized },
            { company: { $exists: false } },
            { company: null },
            { company: '' },
        ],
    };

    if (!Object.keys(base).length) return clause;
    return { $and: [base, clause] };
};

const companyMatchStage = (company) => {
    const filter = withCompany({}, company);
    if (!Object.keys(filter).length) return null;
    return { $match: filter };
};

const assignCompany = (payload, company) => {
    const explicit = normalizeCompany(payload.company);
    const active = normalizeCompany(company);
    if (explicit) payload.company = explicit;
    else if (payload.company !== undefined) delete payload.company;
    else if (active) payload.company = active;
    return payload;
};

module.exports = {
    COMPANIES,
    normalizeCompany,
    withCompany,
    companyMatchStage,
    assignCompany,
};
