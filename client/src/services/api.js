import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hms_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      const isAuthRequest = url.includes('/auth/login') || url.includes('/auth/register');
      if (!isAuthRequest) {
        localStorage.removeItem('hms_token');
        localStorage.removeItem('hms_user');
        window.dispatchEvent(new CustomEvent('hms:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export const extractError = (err) => {
  const firstFieldError = err?.response?.data?.errors?.[0]?.message;
  if (firstFieldError) return firstFieldError;
  return err?.response?.data?.message || err?.message || 'An unexpected error occurred.';
};

// Additional module helpers keeping the clean services/ tree structure
export const medicalRecordApi = {
  list: (params) => api.get('/medical-records', { params }).then((r) => r.data.data),
  getById: (id) => api.get(`/medical-records/${id}`).then((r) => r.data.data),
  create: (payload) => api.post('/medical-records', payload).then((r) => r.data.data),
  pendingPrescriptions: () =>
    api.get('/medical-records/prescriptions/pending').then((r) => r.data.data),
};

export const laboratoryApi = {
  list: (params) => api.get('/laboratory', { params }).then((r) => r.data.data),
  create: (payload) => api.post('/laboratory', payload).then((r) => r.data.data),
  collectSample: (id, payload) =>
    api.patch(`/laboratory/${id}/collect-sample`, payload).then((r) => r.data.data),
  saveResult: (id, payload) =>
    api.put(`/laboratory/${id}/result`, payload).then((r) => r.data.data),
};

export const pharmacyApi = {
  list: (params) => api.get('/pharmacy', { params }).then((r) => r.data.data),
  create: (payload) => api.post('/pharmacy', payload).then((r) => r.data.data),
  update: (id, payload) => api.put(`/pharmacy/${id}`, payload).then((r) => r.data.data),
  adjustStock: (id, payload) =>
    api.post(`/pharmacy/${id}/stock`, payload).then((r) => r.data.data),
  movements: () => api.get('/pharmacy/movements').then((r) => r.data.data),
  dispense: (payload) => api.post('/pharmacy/dispense', payload).then((r) => r.data.data),
};

export const staffApi = {
  list: (params) => api.get('/staff', { params }).then((r) => r.data.data),
  create: (payload) => api.post('/staff', payload).then((r) => r.data.data),
  attendance: (params) => api.get('/staff/attendance', { params }).then((r) => r.data.data),
  markAttendance: (payload) =>
    api.post('/staff/attendance', payload).then((r) => r.data.data),
  leaves: () => api.get('/staff/leaves').then((r) => r.data.data),
  createLeave: (payload) => api.post('/staff/leaves', payload).then((r) => r.data.data),
  updateLeave: (id, status) =>
    api.patch(`/staff/leaves/${id}`, { status }).then((r) => r.data.data),
};

export const reportApi = {
  dashboard: () => api.get('/reports/dashboard').then((r) => r.data.data),
  patients: () => api.get('/reports/patients').then((r) => r.data.data),
  appointments: () => api.get('/reports/appointments').then((r) => r.data.data),
  revenue: () => api.get('/reports/revenue').then((r) => r.data.data),
  pharmacy: () => api.get('/reports/pharmacy').then((r) => r.data.data),
  laboratory: () => api.get('/reports/laboratory').then((r) => r.data.data),
  staff: () => api.get('/reports/staff').then((r) => r.data.data),
};

export default api;
