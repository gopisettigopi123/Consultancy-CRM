const fs = require('fs');
const path = require('path');

const getUploadsDirectory = () => path.resolve(
    process.env.UPLOADS_DIR || path.join(__dirname, '../uploads')
);

const ensureUploadsDirectory = () => {
    const uploadsDirectory = getUploadsDirectory();
    fs.mkdirSync(uploadsDirectory, { recursive: true });
    return uploadsDirectory;
};

const createResumeFilename = (originalName) => {
    const safeName = path.basename(originalName || '').replace(/[^a-zA-Z0-9._-]/g, '_');
    return `${Date.now()}-${safeName}`;
};

const getResumePath = (resumeUrl) => {
    const uploadsDirectory = getUploadsDirectory();
    const filename = path.basename(String(resumeUrl).replace(/\\/g, '/'));
    const fullPath = path.resolve(uploadsDirectory, filename);
    const relativePath = path.relative(uploadsDirectory, fullPath);
    if (
        !relativePath
        || relativePath === '..'
        || relativePath.startsWith(`..${path.sep}`)
        || path.isAbsolute(relativePath)
    ) {
        throw new Error('Invalid resume file path');
    }
    return fullPath;
};

module.exports = {
    getUploadsDirectory,
    ensureUploadsDirectory,
    createResumeFilename,
    getResumePath,
};
