import api from './api.js';

export const authService = {
  register: (data) => api.post('/auth/register', data).then((r) => r.data),
  login: (data) => api.post('/auth/login', data).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  refresh: () => api.post('/auth/refresh-token').then((r) => r.data),
  googleUrl: () => `${import.meta.env.VITE_API_URL || '/api'}/auth/google`,
};
