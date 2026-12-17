import api from './api';

const taskService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/tasks', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/tasks/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/tasks', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/tasks/${id}`, payload);
    return data;
  },
  updateStatus: async (id, status) => {
    const { data } = await api.patch(`/tasks/${id}/status`, { status });
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
  },
};

export default taskService;
