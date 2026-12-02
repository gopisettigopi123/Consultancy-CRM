const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

const isPlainObject = (value) => value && typeof value === 'object' && !Array.isArray(value);

const validateObjectIdParams = (...paramNames) => (req, res, next) => {
    for (const name of paramNames) {
        const value = req.params[name];
        if (value && !mongoose.Types.ObjectId.isValid(value)) {
            return next(new AppError(`Invalid ${name}`, 400, { field: name }, 'INVALID_PARAMETER'));
        }
    }
    next();
};

const validateObjectIdsInQuery = (...queryNames) => (req, res, next) => {
    for (const name of queryNames) {
        const value = req.query[name];
        if (value && !mongoose.Types.ObjectId.isValid(value)) {
            return next(new AppError(`Invalid ${name}`, 400, { field: name }, 'INVALID_QUERY'));
        }
    }
    next();
};

const validateBody = ({ allowed = [], required = [], enums = {}, numbers = [], booleans = [], objectIds = [], reject = [] } = {}) =>
    (req, res, next) => {
        if (!isPlainObject(req.body)) {
            return next(new AppError('Request body must be a JSON object', 400, {}, 'INVALID_BODY'));
        }

        const deniedFields = ['_id', 'createdAt', 'updatedAt', 'createdBy', ...reject];
        const sentDenied = deniedFields.filter((field) => Object.prototype.hasOwnProperty.call(req.body, field));
        if (sentDenied.length) {
            return next(new AppError(
                `Server-controlled fields cannot be provided: ${sentDenied.join(', ')}`,
                400,
                { fields: sentDenied },
                'SERVER_CONTROLLED_FIELD'
            ));
        }

        if (allowed.length) {
            const unknown = Object.keys(req.body).filter((field) => !allowed.includes(field));
            if (unknown.length) {
                return next(new AppError(
                    `Unknown request fields: ${unknown.join(', ')}`,
                    400,
                    { fields: unknown },
                    'UNKNOWN_FIELDS'
                ));
            }
        }

        const missing = required.filter((field) => {
            const value = req.body[field];
            return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
        });
        if (missing.length) {
            return next(new AppError(
                `Missing required fields: ${missing.join(', ')}`,
                400,
                { fields: missing },
                'MISSING_FIELDS'
            ));
        }

        for (const [field, values] of Object.entries(enums)) {
            if (req.body[field] !== undefined && !values.includes(req.body[field])) {
                return next(new AppError(`Invalid value for ${field}`, 400, { field, allowedValues: values }, 'INVALID_FIELD_VALUE'));
            }
        }

        for (const field of numbers) {
            if (req.body[field] !== undefined && req.body[field] !== '' && !Number.isFinite(Number(req.body[field]))) {
                return next(new AppError(`Invalid numeric value for ${field}`, 400, { field }, 'INVALID_FIELD_VALUE'));
            }
        }

        for (const field of booleans) {
            if (req.body[field] !== undefined && typeof req.body[field] !== 'boolean') {
                return next(new AppError(`Invalid boolean value for ${field}`, 400, { field }, 'INVALID_FIELD_VALUE'));
            }
        }

        for (const field of objectIds) {
            if (req.body[field] !== undefined && req.body[field] !== null && req.body[field] !== '' &&
                !mongoose.Types.ObjectId.isValid(req.body[field])) {
                return next(new AppError(`Invalid ${field}`, 400, { field }, 'INVALID_FIELD_VALUE'));
            }
        }

        next();
    };

const validateQuery = ({ allowed = [], maxLimit = 100 } = {}) => (req, res, next) => {
    if (allowed.length) {
        const unknown = Object.keys(req.query).filter((field) => !allowed.includes(field));
        if (unknown.length) {
            return next(new AppError(
                `Unknown query parameters: ${unknown.join(', ')}`,
                400,
                { fields: unknown },
                'INVALID_QUERY'
            ));
        }
    }

    for (const field of ['page', 'limit']) {
        if (req.query[field] !== undefined) {
            const value = Number(req.query[field]);
            if (!Number.isInteger(value) || value < 1) {
                return next(new AppError(`Invalid ${field} query parameter`, 400, { field }, 'INVALID_QUERY'));
            }
        }
    }
    if (req.query.limit !== undefined && Number(req.query.limit) > maxLimit) {
        return next(new AppError(`limit cannot exceed ${maxLimit}`, 400, { field: 'limit', maxLimit }, 'INVALID_QUERY'));
    }

    next();
};

module.exports = { validateObjectIdParams, validateObjectIdsInQuery, validateBody, validateQuery };
