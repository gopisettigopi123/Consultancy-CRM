class AppError extends Error {
    constructor(message, statusCode = 500, extra = {}, code = 'APP_ERROR') {
        super(message);
        this.statusCode = statusCode;
        this.extra = extra;
        this.code = code;
        this.isOperational = true;
    }
}

module.exports = AppError;
