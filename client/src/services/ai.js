import api from './api.js';

export const aiService = {
  summarize: (videoId) => api.post('/ai/summarize', { videoId }).then((r) => r.data),
  generateNotes: (videoId) => api.post('/ai/generate-notes', { videoId }).then((r) => r.data),
  generateTags: (videoId) => api.post('/ai/generate-tags', { videoId }).then((r) => r.data),
  categorize: (videoId) => api.post('/ai/categorize', { videoId }).then((r) => r.data),
};
