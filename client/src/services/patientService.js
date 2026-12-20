import api from './api';

const patientService = {
  getAll: (params) => api.get('/patients', { params }).then((r) => r.data.data),
  getById: (id) => api.get(`/patients/${id}`).then((r) => r.data.data),
  create: (payload) => api.post('/patients', payload).then((r) => r.data.data),
  update: (id, payload) => api.put(`/patients/${id}`, payload).then((r) => r.data.data),
  remove: (id) => api.delete(`/patients/${id}`).then((r) => r.data),
  addDocument: (id, payload) =>
    api.post(`/patients/${id}/documents`, payload).then((r) => r.data.data),
};

export default patientService;
