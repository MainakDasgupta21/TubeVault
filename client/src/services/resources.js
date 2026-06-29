import api from './api.js';

export const categoryService = {
  list: () => api.get('/categories').then((r) => r.data),
  create: (data) => api.post('/categories', data).then((r) => r.data),
  update: (id, data) => api.put(`/categories/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/categories/${id}`).then((r) => r.data),
};

export const collectionService = {
  list: () => api.get('/collections').then((r) => r.data),
  create: (data) => api.post('/collections', data).then((r) => r.data),
  update: (id, data) => api.put(`/collections/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/collections/${id}`).then((r) => r.data),
  videos: (id) => api.get(`/collections/${id}/videos`).then((r) => r.data),
};

export const revisionService = {
  today: () => api.get('/revisions/today').then((r) => r.data),
  schedule: () => api.get('/revisions/schedule').then((r) => r.data),
  complete: (videoId) => api.post(`/revisions/${videoId}/complete`).then((r) => r.data),
};

export const analyticsService = {
  overview: () => api.get('/analytics/overview').then((r) => r.data),
  byCategory: () => api.get('/analytics/by-category').then((r) => r.data),
  watchProgress: () => api.get('/analytics/watch-progress').then((r) => r.data),
  revisionStreak: () => api.get('/analytics/revision-streak').then((r) => r.data),
};

export const userService = {
  updateProfile: (data) => api.put('/users/profile', data).then((r) => r.data),
  changePassword: (data) => api.put('/users/password', data).then((r) => r.data),
  deleteAccount: () => api.delete('/users/account').then((r) => r.data),
  importData: (data) => api.post('/users/import', data).then((r) => r.data),
  exportUrl: (format) => `${import.meta.env.VITE_API_URL || '/api'}/users/export?format=${format}`,
  exportData: (format) =>
    api.get(`/users/export`, { params: { format }, responseType: 'blob' }).then((r) => r.data),
};
