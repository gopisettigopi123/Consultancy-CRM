import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  // Prevent a sleeping/unreachable deployment from leaving the UI in a
  // permanent loading state.
  timeout: 20000,
  // withCredentials: true,
});

// Attach JW T token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('crm_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  let storedUser = null;
  try {
    storedUser = JSON.parse(localStorage.getItem('crm_user') || 'null');
  } catch {
    storedUser = null;
  }
  const roleName = storedUser?.role?.name || storedUser?.role;
  const assignedCompanies = storedUser?.allowedCompanies;
  const isOrganizationAdmin = roleName === 'Admin' || roleName === 'Admin Team';
  const storedCompany = localStorage.getItem('crm_active_company');
  const company = !isOrganizationAdmin && Array.isArray(assignedCompanies) && assignedCompanies.length
    ? (storedCompany === 'ALL' || assignedCompanies.includes(storedCompany)
      ? storedCompany
      : assignedCompanies[0])
    : storedCompany;
  if (company) {
    config.headers['X-Company'] = company;
  } else {
    delete config.headers['X-Company'];
  }
  return config;
});

// Global response interceptor for session expiration
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401 && !error.config.url.includes('/auth/login')) {
      // Token expired or invalid — clear session and force login
      localStorage.removeItem('crm_token');
      localStorage.removeItem('crm_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const loginUser = (data) => API.post('/auth/login', data);
export const registerUser = (data) => API.post('/auth/register', data);
export const logoutUser = () => API.get('/auth/logout');
export const getMe = () => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/profile', data);
export const forgotPassword = (data) => API.post('/auth/forgot-password', data);
export const resetPassword = (data) => API.post('/auth/reset-password', data);


// Candidates
export const getCandidates = (params, config = {}) => API.get('/candidates', { ...config, params });
export const getCandidate = (id) => API.get(`/candidates/${id}`);
export const downloadCandidateResume = (id) => API.get(`/candidates/${id}/resume`, { responseType: 'blob' });
export const createCandidate = (data) => API.post('/candidates', data);
export const updateCandidate = (id, data) => API.put(`/candidates/${id}`, data);
export const deleteCandidate = (id) => API.delete(`/candidates/${id}`);
export const exportCandidates = () => API.get('/candidates/export', { responseType: 'blob' });

// Training
export const getAllTraining = () => API.get('/training');
export const getTrainingByCandidate = (id) => API.get(`/training/candidate/${id}`);
export const createTraining = (data) => API.post('/training', data);
export const updateTraining = (id, data) => API.put(`/training/${id}`, data);

// Mocks
export const getAllMocks = () => API.get('/mocks');
export const getMocksByCandidate = (id) => API.get(`/mocks/candidate/${id}`);
export const createMock = (data) => API.post('/mocks', data);
export const updateMock = (id, data) => API.put(`/mocks/${id}`, data);

// Marketing
export const getAllMarketing = () => API.get('/marketing');
export const getMarketingByCandidate = (id) => API.get(`/marketing/candidate/${id}`);
export const createMarketing = (data) => API.post('/marketing', data);
export const updateMarketing = (id, data) => API.put(`/marketing/${id}`, data);

// Vendors
export const getAllVendors = (params) => API.get('/vendors', { params });
export const createVendor = (data) => API.post('/vendors', data);
export const updateVendor = (id, data) => API.put(`/vendors/${id}`, data);
export const deleteVendor = (id) => API.delete(`/vendors/${id}`);

export const getSubmissionsByCandidate = (id) => API.get(`/submissions/candidate/${id}`);
export const checkDuplicateSubmission = (params) => API.get('/submissions/check-duplicate', { params });

// Interview Calendar
export const getInterviews = (params) => API.get('/interviews', { params });
export const createInterview = (data) => API.post('/interviews', data);
export const updateInterview = (id, data) => API.put(`/interviews/${id}`, data);
export const deleteInterview = (id) => API.delete(`/interviews/${id}`);

// Activity Logs
export const getActivityLogs = () => API.get('/activity-logs');

// HR (Employees, Attendance, Payroll)
export const getEmployees = () => API.get('/hr/employees');
export const createEmployee = (data) => API.post('/hr/employees', data);
export const updateEmployee = (id, data) => API.put(`/hr/employees/${id}`, data);
export const deleteEmployee = (id) => API.delete(`/hr/employees/${id}`);

export const getAttendance = () => API.get('/hr/attendance');
export const createAttendance = (data) => API.post('/hr/attendance', data);
export const deleteAttendance = (id) => API.delete(`/hr/attendance/${id}`);

export const getPayrolls = () => API.get('/hr/payroll');
export const createPayroll = (data) => API.post('/hr/payroll', data);
export const updatePayroll = (id, data) => API.put(`/hr/payroll/${id}`, data);
export const deletePayroll = (id) => API.delete(`/hr/payroll/${id}`);

export default API;
