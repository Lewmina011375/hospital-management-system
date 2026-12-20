import api from './api';

const billingService = {
  getAll: (params) => api.get('/billing', { params }).then((r) => r.data.data),
  getById: (id) => api.get(`/billing/${id}`).then((r) => r.data.data),
  create: (payload) => api.post('/billing', payload).then((r) => r.data.data),
  recordPayment: (id, payload) =>
    api.post(`/billing/${id}/payments`, payload).then((r) => r.data.data),
  getPayments: () => api.get('/billing/payments').then((r) => r.data.data),
};

export default billingService;
