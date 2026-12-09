const {
    Document,
    AlignmentType,
    HeadingLevel,
    Packer,
    Paragraph,
    TextRun,
} = require('docx');

const resumeHeadings = new Set([
    'SUMMARY',
    'PROFESSIONAL SUMMARY',
    'PROFESSIONAL EXPERIENCE',
    'WORK EXPERIENCE',
    'EXPERIENCE',
    'PROJECT EXPERIENCE',
    'PROJECTS',
    'TECHNICAL SKILLS',
    'SKILLS',
    'CLIENT RESPONSIBILITIES',
    'PROJECT DESCRIPTIONS',
    'ENVIRONMENT / TECHNOLOGIES',
    'EDUCATION',
    'CERTIFICATIONS',
    'CERTIFICATIONS & TRAINING',
    'ACHIEVEMENTS',
    'ADDITIONAL INFORMATION',
]);

const isContactLine = (text) => /(?:@|linkedin|https?:\/\/|www\.|\b(?:email|phone|mobile|location|address)\s*:)/i.test(text);
const isProjectMetadata = (text) => (
    /^(?:project|client|employer|company|role|title|dates?|duration|environment|technologies|tech stack)\s*[:|—–-]/i.test(text)
    || (text.includes('|') && text.length <= 180)
);

const toParagraph = (line, index, firstContentIndex) => {
    const text = line.trim();
    if (!text) return new Paragraph({ children: [], spacing: { after: 100 } });
    if (resumeHeadings.has(text.toUpperCase())) {
        return new Paragraph({
            text,
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 240, after: 100 },
        });
    }
    if (isContactLine(text)) {
        return new Paragraph({
            children: [new TextRun({ text, size: 18, color: '555555' })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 80 },
        });
    }
    if (index === firstContentIndex) {
        return new Paragraph({
            children: [new TextRun({ text, bold: true, size: 32 })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 120 },
        });
    }
    if (isProjectMetadata(text)) {
        return new Paragraph({
            children: [new TextRun({ text, bold: true })],
            spacing: { before: 100, after: 60 },
        });
    }

    const bulletText = text.replace(/^(?:[-*•]\s+|\d+[.)]\s+)/, '');
    return new Paragraph({
        children: [new TextRun({ text: bulletText })],
        bullet: { level: 0 },
        indent: { left: 360, hanging: 180 },
        spacing: { after: 100 },
    });
};

const createResumeDocx = async (resumeText) => {
    const lines = String(resumeText || '').split(/\r?\n/);
    const firstContentIndex = lines.findIndex((line) => line.trim());
    const paragraphs = lines.map((line, index) => toParagraph(line, index, firstContentIndex));
    const document = new Document({
        title: 'Tailored Resume',
        sections: [{
            properties: {
                page: {
                    margin: { top: 720, right: 900, bottom: 720, left: 900 },
                },
            },
            children: paragraphs,
        }],
    });
    return Packer.toBuffer(document);
};

module.exports = { createResumeDocx };
