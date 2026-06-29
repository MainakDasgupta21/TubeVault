import { create } from 'zustand';

export const getInitialTheme = () => {
  if (typeof window === 'undefined') return 'dark';
  const stored = localStorage.getItem('tubevault-theme');
  if (stored === 'dark' || stored === 'light') return stored;
  // First visit: respect the OS preference, defaulting to dark.
  if (window.matchMedia?.('(prefers-color-scheme: light)').matches) return 'light';
  return 'dark';
};

export const applyTheme = (theme) => {
  const root = document.documentElement;
  if (theme === 'light') root.classList.add('light');
  else root.classList.remove('light');
  localStorage.setItem('tubevault-theme', theme);
};

export const useUIStore = create((set, get) => ({
  theme: getInitialTheme(),
  sidebarCollapsed: false,
  addVideoOpen: false,
  view: localStorage.getItem('tubevault-view') || 'grid', // grid | list

  setTheme: (theme) => {
    applyTheme(theme);
    set({ theme });
  },
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    set({ theme: next });
  },
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setAddVideoOpen: (v) => set({ addVideoOpen: v }),
  setView: (view) => {
    localStorage.setItem('tubevault-view', view);
    set({ view });
  },
}));
