const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => {
        const safeName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
        cb(null, `${Date.now()}-${safeName}`);
    },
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
