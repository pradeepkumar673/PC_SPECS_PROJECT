import { create } from 'zustand';
import { fetchApiHealth } from '../api/client.js';

export const useHealthStore = create((set) => ({
  health: null,
  loading: false,
  error: null,
  async refreshHealth() {
    set({ loading: true, error: null });
    try {
      const data = await fetchApiHealth();
      set({ health: data, loading: false, error: null });
    } catch (err) {
      const message =
        err?.response?.data?.error?.message ||
        err?.message ||
        'Unable to reach backend health endpoint.';
      set({ health: null, loading: false, error: message });
    }
  },
}));
