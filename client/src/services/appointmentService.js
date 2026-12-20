import api from './api';

const appointmentService = {
  getAll: (params) => api.get('/appointments', { params }).then((r) => r.data.data),
  getById: (id) => api.get(`/appointments/${id}`).then((r) => r.data.data),
  create: (payload) => api.post('/appointments', payload).then((r) => r.data.data),
  update: (id, payload) => api.put(`/appointments/${id}`, payload).then((r) => r.data.data),
  cancel: (id) => api.patch(`/appointments/${id}/cancel`).then((r) => r.data.data),
};

export default appointmentService;
