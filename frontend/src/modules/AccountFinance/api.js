import API from '../../services/api';

export const getCandidatePayments = () => API.get('/payments');
export const createCandidatePayment = (data) => API.post('/payments', data);
export const getPaymentEmployees = () => API.get('/payments/employees');
