import API from '../../services/api';

export const getAIStatus = () => API.get('/ai/status');
export const getAICandidates = () => API.get('/ai/candidates');
export const getAIHistory = (feature) => API.get('/ai/history', { params: feature ? { feature } : {} });

export const runTechFinder = (data) => API.post('/ai/tech-finder', data);
export const runJDExtractor = (data) => API.post('/ai/jd-extractor', data);
export const runResumeAnalyzer = (data) => API.post('/ai/resume-analyzer', data);
export const runSmartSearch = (data) => API.post('/ai/smart-search', data);
export const matchJDCandidates = (data) => API.post('/ai/match-jd-candidates', data);
