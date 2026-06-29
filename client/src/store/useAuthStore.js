import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isInitialized: false, // becomes true after the first /auth/me check

  setUser: (user) => set({ user, isAuthenticated: Boolean(user) }),
  login: (user) => set({ user, isAuthenticated: true }),
  logout: () => set({ user: null, isAuthenticated: false }),
  clearUser: () => set({ user: null, isAuthenticated: false }),
  setInitialized: (v) => set({ isInitialized: v }),
}));
