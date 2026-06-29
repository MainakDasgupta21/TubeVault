import api from './api.js';

export const youtubeService = {
  fetch: (url) => api.post('/youtube/fetch', { url }).then((r) => r.data),
};
