import API, { getAllVendors } from '../../services/api';

export const getRequirements = (params) => API.get('/requirements', { params });
export const createRequirement = (data) => API.post('/requirements', data);
export const updateRequirement = (id, data) => API.put(`/requirements/${id}`, data);
export const deleteRequirement = (id) => API.delete(`/requirements/${id}`);
export { getAllVendors };
