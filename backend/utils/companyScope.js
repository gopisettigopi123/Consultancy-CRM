const mongoose = require('mongoose');

const COMPANIES = ['BNS', 'CQ', 'TB', 'ALICE'];

const normalizeCompany = (value) => {
    if (value === undefined || value === null || value === '' || value === 'ALL') return null;
    const company = String(value).toUpperCase();
    return COMPANIES.includes(company) ? company : null;
};

const normalizeCompanyScope = (scope) => {
    if (typeof scope === 'string') {
        const normalized = normalizeCompany(scope);
        if (String(scope).toUpperCase() === 'ALL') {
            return {
                mode: 'all',
                companyCode: 'ALL',
                companyId: null,
                companyIds: [],
                companyCodes: [...COMPANIES],
            };
        }
        return {
            mode: 'single',
            companyCode: normalized,
            companyId: null,
            companyIds: normalized ? [normalized] : [],
            companyCodes: normalized ? [normalized] : [],
        };
    }

    if (!scope || typeof scope !== 'object') return null;
    const mode = scope.mode === 'all' ? 'all' : 'single';
    const companyCode = mode === 'all'
        ? 'ALL'
        : normalizeCompany(scope.companyCode || scope.company);
    const companyIds = Array.isArray(scope.companyIds)
        ? scope.companyIds.filter((id) => mongoose.Types.ObjectId.isValid(id))
        : [];
    const companyCodes = Array.isArray(scope.companyCodes)
        ? scope.companyCodes.map(normalizeCompany).filter(Boolean)
        : [];
    const companyId = scope.companyId && mongoose.Types.ObjectId.isValid(scope.companyId)
        ? scope.companyId
        : null;

    if (mode === 'single') {
        if (companyId && !companyIds.length) companyIds.push(companyId);
        if (companyCode && !companyCodes.length) companyCodes.push(companyCode);
    }

    return {
        mode,
        companyCode,
        companyId,
        companyIds,
        companyCodes,
    };
};

const scopeFilter = (scope) => {
    const normalized = normalizeCompanyScope(scope);
    if (!normalized) return {};

    if (normalized.mode === 'all') {
        const idFilter = normalized.companyIds.length
            ? { companyId: { $in: normalized.companyIds } }
            : null;
        const legacyFilter = normalized.companyCodes.length
            ? { company: { $in: normalized.companyCodes } }
            : null;

        if (idFilter && legacyFilter) {
            return {
                $or: [
                    idFilter,
                    { companyId: null, company: legacyFilter.company },
                    { companyId: { $exists: false }, company: legacyFilter.company },
                ],
            };
        }
        if (idFilter) return idFilter;
        if (legacyFilter) return legacyFilter;
        return { _id: null };
    }

    if (normalized.companyId) {
        const legacy = normalized.companyCode
            ? {
                $or: [
                    { companyId: normalized.companyId },
                    { companyId: null, company: normalized.companyCode },
                    { companyId: { $exists: false }, company: normalized.companyCode },
                ],
            }
            : { companyId: normalized.companyId };
        return legacy;
    }

    if (normalized.companyCode) return { company: normalized.companyCode };
    return { _id: null };
};

const withCompany = (query = {}, company) => {
    const normalized = normalizeCompanyScope(company);
    const base = query && Object.keys(query).length ? query : {};
    const filter = scopeFilter(normalized);
    if (!Object.keys(filter).length) return base;

    if (!Object.keys(base).length) return filter;
    return { $and: [base, filter] };
};

const companyMatchStage = (company) => {
    const filter = withCompany({}, company);
    if (!Object.keys(filter).length) return null;
    return { $match: filter };
};

const scopeMatchStage = (scope) => {
    const filter = scopeFilter(scope);
    if (!Object.keys(filter).length) return null;
    return { $match: filter };
};

const assignCompany = (payload, company) => {
    const scope = normalizeCompanyScope(company);
    if (scope?.mode === 'all') {
        throw new Error('A single company scope is required for writes');
    }
    if (payload.company !== undefined) delete payload.company;
    if (payload.companyId !== undefined) delete payload.companyId;
    if (scope?.companyCode) payload.company = scope.companyCode;
    if (scope?.companyId) payload.companyId = scope.companyId;
    return payload;
};

const requireSingleCompanyScope = (scope) => {
    const normalized = normalizeCompanyScope(scope);
    if (!normalized || normalized.mode !== 'single' || !normalized.companyCode) {
        const error = new Error('Select one company before creating or changing company data');
        error.code = 'COMPANY_CONTEXT_REQUIRED';
        error.statusCode = 400;
        throw error;
    }
    return normalized;
};

const scopeCompanyCode = (scope) => normalizeCompanyScope(scope)?.companyCode || null;

const scopeCompanyId = (scope) => normalizeCompanyScope(scope)?.companyId || null;

const scopeAllowsCompany = (scope, companyCode, companyId) => {
    const normalized = normalizeCompanyScope(scope);
    if (!normalized) return false;
    const code = normalizeCompany(companyCode);
    const idMatches = companyId
        ? (normalized.mode === 'all'
            ? normalized.companyIds.some((id) => String(id) === String(companyId))
            : normalized.companyId && String(companyId) === String(normalized.companyId))
        : null;
    const codeMatches = code
        ? (normalized.mode === 'all'
            ? normalized.companyCodes.includes(code)
            : normalized.companyCode === code)
        : null;

    if (idMatches !== null && codeMatches !== null) return idMatches && codeMatches;
    if (idMatches !== null) return idMatches;
    if (codeMatches !== null) return codeMatches;

    if (normalized.mode === 'all') {
        return false;
    }
    return false;
};

module.exports = {
    COMPANIES,
    normalizeCompany,
    normalizeCompanyScope,
    scopeFilter,
    withCompany,
    companyMatchStage,
    scopeMatchStage,
    assignCompany,
    requireSingleCompanyScope,
    scopeCompanyCode,
    scopeCompanyId,
    scopeAllowsCompany,
};
