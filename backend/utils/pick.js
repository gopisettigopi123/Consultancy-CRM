const pick = (source, keys) => {
    const out = {};
    if (!source || typeof source !== 'object') return out;
    keys.forEach((key) => {
        if (source[key] !== undefined) out[key] = source[key];
    });
    return out;
};

const toStringList = (value) => {
    if (Array.isArray(value)) {
        return value.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof value === 'string') {
        return value.split(',').map((item) => item.trim()).filter(Boolean);
    }
    return undefined;
};

const requireFields = (source, fields) => {
    const AppError = require('./AppError');
    const missing = fields.filter((field) => {
        const value = source[field];
        return value === undefined || value === null || value === '';
    });
    if (missing.length) {
        throw new AppError(`Missing required fields: ${missing.join(', ')}`, 400);
    }
};

module.exports = { pick, toStringList, requireFields };
