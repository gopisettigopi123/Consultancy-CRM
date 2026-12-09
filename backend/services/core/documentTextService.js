const { PDFParse } = require('pdf-parse');
const mammoth = require('mammoth');
const AppError = require('../../utils/AppError');

const extractDocumentText = async (buffer, extension) => {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        throw new AppError('The selected resume file is empty or unreadable.', 400, {}, 'INVALID_RESUME_FILE');
    }

    if (extension === '.pdf') {
        if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
            throw new AppError('The uploaded file is not a valid PDF.', 400, {}, 'INVALID_RESUME_FILE');
        }

        const parser = new PDFParse({ data: buffer });
        try {
            const parsed = await parser.getText();
            return (parsed?.text || '').trim();
        } catch {
            throw new AppError('The PDF could not be read. Try another PDF or paste the resume text.', 400, {}, 'UNREADABLE_RESUME');
        } finally {
            if (typeof parser.destroy === 'function') await parser.destroy();
        }
    }

    if (extension === '.docx') {
        if (buffer.subarray(0, 2).toString('ascii') !== 'PK') {
            throw new AppError('The uploaded file is not a valid DOCX document.', 400, {}, 'INVALID_RESUME_FILE');
        }

        try {
            const parsed = await mammoth.extractRawText({ buffer });
            return (parsed.value || '').trim();
        } catch {
            throw new AppError('The DOCX could not be read. Try another document or paste the resume text.', 400, {}, 'UNREADABLE_RESUME');
        }
    }

    if (extension === '.txt') {
        return buffer.toString('utf8').trim();
    }

    return '';
};

module.exports = { extractDocumentText };
