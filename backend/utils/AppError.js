class AppError extends Error {
    constructor(message, statusCode = 500, extra = {}) {
        super(message);
        this.statusCode = statusCode;
        this.extra = extra;
        this.isOperational = true;
    }
}

module.exports = AppError;
