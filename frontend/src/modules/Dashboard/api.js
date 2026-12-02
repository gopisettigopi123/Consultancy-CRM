import API from '../../services/api';

export const getDashboardStats = (config = {}) => API.get('/dashboard/stats', config);
