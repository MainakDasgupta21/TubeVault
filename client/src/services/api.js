import axios from 'axios';
import { useAuthStore } from '@/store/useAuthStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// ---- Refresh-token handling ----
// On a 401, attempt a single silent refresh, then replay the original request.
let isRefreshing = false;
let pendingQueue = [];

const flushQueue = (error) => {
  pendingQueue.forEach((p) => (error ? p.reject(error) : p.resolve()));
  pendingQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const url = original?.url || '';

    // Don't try to refresh for the auth endpoints themselves (avoids loops).
    // `/auth/me` is intentionally allowed to refresh so an expired access token
    // with a still-valid refresh token auto-recovers on app load.
    const isAuthRoute =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh-token');

    if (status === 401 && !original._retry && !isAuthRoute) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({ resolve, reject });
        }).then(() => api(original));
      }

      original._retry = true;
      isRefreshing = true;
      try {
        await api.post('/auth/refresh-token');
        flushQueue(null);
        return api(original);
      } catch (refreshErr) {
        flushQueue(refreshErr);
        // Refresh failed: clear auth. For normal API calls, send the user to
        // login. The initial `/auth/me` bootstrap probe is excluded — SPA route
        // guards handle that case without a hard reload.
        try {
          useAuthStore.getState().logout();
        } catch {
          /* store not ready */
        }
        const isBootstrapProbe = url.includes('/auth/me');
        if (
          !isBootstrapProbe &&
          typeof window !== 'undefined' &&
          !window.location.pathname.startsWith('/auth/')
        ) {
          window.location.assign('/auth/login');
        }
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// Normalize backend error messages for the UI.
export const getErrorMessage = (error, fallback = 'Something went wrong') =>
  error?.response?.data?.message || error?.message || fallback;

export default api;
