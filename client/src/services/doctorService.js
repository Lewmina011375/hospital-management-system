import api from './api';

const doctorService = {
  getAll: (params) => api.get('/doctors', { params }).then((r) => r.data.data),
  getById: (id) => api.get(`/doctors/${id}`).then((r) => r.data.data),
  create: (payload) => api.post('/doctors', payload).then((r) => r.data.data),
  update: (id, payload) => api.put(`/doctors/${id}`, payload).then((r) => r.data.data),
  getDepartments: () => api.get('/doctors/departments').then((r) => r.data.data),
  addSchedule: (id, payload) =>
    api.post(`/doctors/${id}/schedules`, payload).then((r) => r.data.data),
  deleteSchedule: (id, scheduleId) =>
    api.delete(`/doctors/${id}/schedules/${scheduleId}`).then((r) => r.data),
};

export default doctorService;
