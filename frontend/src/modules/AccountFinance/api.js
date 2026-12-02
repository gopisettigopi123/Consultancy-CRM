import API, { getCandidates } from '../../services/api';

export const getCandidatePayments = () => API.get('/payments');
export const createCandidatePayment = (data) => API.post('/payments', data);
export { getCandidates };
