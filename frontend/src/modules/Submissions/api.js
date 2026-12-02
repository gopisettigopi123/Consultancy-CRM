import API from '../../services/api';

export const getSubmissions = (params) => API.get('/submissions', { params });
export const createSubmission = (data) => API.post('/submissions', data);
export const updateSubmission = (id, data) => API.put(`/submissions/${id}`, data);
