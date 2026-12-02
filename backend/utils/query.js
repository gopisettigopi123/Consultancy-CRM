const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const contains = (value) => ({ $regex: escapeRegex(value), $options: 'i' });

const paginate = (query = {}, defaultLimit = 10) => {
    const page = Math.max(parseInt(query.page, 10) || 1, 1);
    const requestedLimit = parseInt(query.limit, 10) || defaultLimit;
    const limit = Math.min(Math.max(requestedLimit, 1), 500);
    return { page, limit, skip: (page - 1) * limit };
};

module.exports = { escapeRegex, contains, paginate };
