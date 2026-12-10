const mongoose = require('mongoose');
const { COMPANIES } = require('../utils/companyScope');
const { RESUME_STUDIO_SECTIONS } = require('../constants/resumeStudio');

const resumePromptTemplateSchema = new mongoose.Schema({
    company: {
        type: String,
        enum: COMPANIES,
        required: true,
        index: true,
    },
    companyId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
        index: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80,
    },
    description: {
        type: String,
        trim: true,
        maxlength: 300,
        default: '',
    },
    professionalSummaryPoints: {
        type: Number,
        min: 1,
        max: 8,
        default: 4,
    },
    responsibilitiesPerClient: {
        type: Number,
        min: 1,
        max: 12,
        default: 5,
    },
    minimumWordsPerResponsibility: {
        type: Number,
        min: 5,
        max: 60,
        default: 18,
    },
    humanProfessionalLanguage: { type: Boolean, default: true },
    currentProjectPresentTense: { type: Boolean, default: true },
    previousProjectPastTense: { type: Boolean, default: true },
    preserveOriginalFormatting: { type: Boolean, default: true },
    customInstructions: {
        type: String,
        trim: true,
        maxlength: 2000,
        default: '',
    },
    sections: {
        type: [{ type: String, enum: RESUME_STUDIO_SECTIONS }],
        default: RESUME_STUDIO_SECTIONS,
        validate: {
            validator: (sections) => sections.length > 0,
            message: 'Select at least one resume section.',
        },
    },
    isActive: { type: Boolean, default: true, index: true },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
}, { timestamps: true });

resumePromptTemplateSchema.index({ company: 1, isActive: 1, name: 1 });
resumePromptTemplateSchema.index({ companyId: 1, isActive: 1, name: 1 });

module.exports = mongoose.model('ResumePromptTemplate', resumePromptTemplateSchema);
