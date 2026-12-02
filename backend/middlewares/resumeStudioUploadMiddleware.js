const multer = require('multer');
const path = require('path');
const AppError = require('../utils/AppError');

const allowedTypes = new Map([
    ['.pdf', 'application/pdf'],
    ['.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
]);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 8 * 1024 * 1024, fieldSize: 128 * 1024, files: 1 },
    fileFilter: (req, file, callback) => {
        const extension = path.extname(file.originalname || '').toLowerCase();
        const expectedMimeType = allowedTypes.get(extension);
        const mimeTypeMatches = !file.mimetype || file.mimetype === 'application/octet-stream' || file.mimetype === expectedMimeType;
        if (!expectedMimeType || !mimeTypeMatches) {
            return callback(new AppError('Resume must be a PDF or DOCX file.', 400, {}, 'INVALID_RESUME_FILE'));
        }
        callback(null, true);
    },
}).single('resume');

const resumeStudioUpload = (req, res, next) => {
    upload(req, res, (error) => {
        if (!error) return next();
        if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
            return next(new AppError('Resume file must be 8 MB or smaller.', 413, { maxFileSizeBytes: 8 * 1024 * 1024 }, 'RESUME_TOO_LARGE'));
        }
        if (error instanceof AppError) return next(error);
        return next(new AppError('Resume upload could not be processed.', 400, {}, 'INVALID_RESUME_FILE'));
    });
};

module.exports = resumeStudioUpload;
