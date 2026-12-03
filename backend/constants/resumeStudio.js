const RESUME_STUDIO_SECTIONS = [
    'professional_summary',
    'technical_skills',
    'client_responsibilities',
    'project_descriptions',
    'environment',
];

const DEFAULT_RESUME_PROMPT_TEMPLATE = {
    name: 'Balanced recruiter review',
    description: 'Evidence-led suggestions for the selected resume sections.',
    professionalSummaryPoints: 4,
    responsibilitiesPerClient: 5,
    minimumWordsPerResponsibility: 18,
    humanProfessionalLanguage: true,
    currentProjectPresentTense: true,
    previousProjectPastTense: true,
    preserveOriginalFormatting: true,
    customInstructions: '',
    sections: RESUME_STUDIO_SECTIONS,
};

module.exports = { RESUME_STUDIO_SECTIONS, DEFAULT_RESUME_PROMPT_TEMPLATE };
