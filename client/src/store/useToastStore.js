import { create } from 'zustand';

let counter = 0;

export const useToastStore = create((set, get) => ({
  toasts: [],
  push: ({ title, description, variant = 'default', duration = 3500 }) => {
    const id = ++counter;
    set((s) => ({ toasts: [...s.toasts, { id, title, description, variant }] }));
    if (duration) {
      setTimeout(() => get().dismiss(id), duration);
    }
    return id;
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

// Convenience helpers.
export const toast = {
  success: (title, description) =>
    useToastStore.getState().push({ title, description, variant: 'success' }),
  error: (title, description) =>
    useToastStore.getState().push({ title, description, variant: 'error' }),
  info: (title, description) =>
    useToastStore.getState().push({ title, description, variant: 'default' }),
};
