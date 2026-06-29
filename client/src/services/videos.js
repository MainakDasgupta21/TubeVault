import api from './api.js';

export const videoService = {
  list: (params) => api.get('/videos', { params }).then((r) => r.data),
  get: (id) => api.get(`/videos/${id}`).then((r) => r.data),
  create: (data) => api.post('/videos', data).then((r) => r.data),
  update: (id, data) => api.put(`/videos/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/videos/${id}`).then((r) => r.data),
  toggleFavorite: (id) => api.patch(`/videos/${id}/favorite`).then((r) => r.data),
  setStatus: (id, status) => api.patch(`/videos/${id}/status`, { status }).then((r) => r.data),
  revise: (id) => api.patch(`/videos/${id}/revise`).then((r) => r.data),
};
