import API from '../../services/api';

export const getAIStatus = () => API.get('/ai/status');
export const getAICandidates = (company) => API.get('/ai/candidates', { params: company ? { company } : {} });
export const getResumeStudioRequirements = (company) => API.get('/ai/resume-studio/requirements', { params: company ? { company } : {} });
export const getResumeStudioTemplates = (company) => API.get('/ai/resume-studio/templates', { params: company ? { company } : {} });
export const getManagedResumeStudioTemplates = (company) => API.get('/ai/resume-studio/templates/manage', { params: company ? { company } : {} });
export const createResumeStudioTemplate = (data, company) => API.post('/ai/resume-studio/templates', data, { params: company ? { company } : {} });
export const updateResumeStudioTemplate = (templateId, data, company) => API.patch(
  `/ai/resume-studio/templates/${templateId}`,
  data,
  { params: company ? { company } : {} },
);
export const getAIHistory = (feature) => API.get('/ai/history', { params: feature ? { feature } : {} });

export const runTechFinder = (data) => API.post('/ai/tech-finder', data);
export const runJDExtractor = (data) => API.post('/ai/jd-extractor', data);
export const runResumeAnalyzer = (data) => API.post('/ai/resume-analyzer', data);
export const runResumeStudioAnalysis = (data, company) => API.post(
  '/ai/resume-studio/analyze',
  data,
  { params: company ? { company } : {} },
);
export const runResumeStudioSuggestions = (data, company) => API.post(
  '/ai/resume-studio/suggestions',
  data,
  { params: company ? { company } : {} },
);
export const recalculateResumeStudioMatch = (data, company) => API.post(
  '/ai/resume-studio/recalculate',
  data,
  { params: company ? { company } : {} },
);
export const runSmartSearch = (data) => API.post('/ai/smart-search', data);
export const matchJDCandidates = (data) => API.post('/ai/match-jd-candidates', data);
