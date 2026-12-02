const AppError = require('../utils/AppError');

const errorMiddleware = (err, req, res, next) => {
    if (res.headersSent) return next(err);

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            error: err.message,
            code: err.code || 'APP_ERROR',
            ...err.extra,
        });
    }

    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors || {}).map((item) => item.message).join(', ');
        return res.status(400).json({ success: false, error: message || 'Validation failed' });
    }

    if (err.name === 'CastError') {
        return res.status(400).json({ success: false, error: `Invalid ${err.path || 'id'}` });
    }

    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
        return res.status(400).json({ success: false, error: `Duplicate value for ${field}` });
    }

    console.error(err.stack || err);
    return res.status(err.statusCode || 500).json({
        success: false,
        error: err.message || 'Server Error',
    });
};

module.exports = errorMiddleware;
