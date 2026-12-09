const multer = require('multer');
const path = require('path');
const storageService = require('../services/core/storageService');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        try {
            cb(null, storageService.ensureUploadsDirectory());
        } catch (err) {
            cb(err);
        }
    },
    filename: (req, file, cb) => cb(null, storageService.createResumeFilename(file.originalname)),
});

const uploadResume = multer({
    storage,
    limits: { fileSize: 8 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = ['.pdf', '.doc', '.docx', '.txt'];
        const ext = path.extname(file.originalname || '').toLowerCase();
        if (!allowed.includes(ext)) {
            return cb(new Error('Resume must be a PDF, DOC, DOCX, or TXT file'));
        }
        cb(null, true);
    },
}).single('resume');

const resumeUpload = (req, res, next) => {
    uploadResume(req, res, (err) => {
        if (!err) return next();
        err.statusCode = 400;
        next(err);
    });
};

module.exports = { resumeUpload };
