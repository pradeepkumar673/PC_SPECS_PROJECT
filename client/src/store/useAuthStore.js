import { create } from 'zustand';
import { fetchCurrentUser, loginUser, logoutUser, registerUser } from '../api/auth.js';

export const useAuthStore = create((set, get) => ({
  user: null,
  initialized: false,
  loading: false,
  error: null,

  async initAuth() {
    if (get().initialized || get().loading) return;
    set({ loading: true, error: null });
    try {
      const user = await fetchCurrentUser();
      set({ user, initialized: true, loading: false, error: null });
    } catch {
      set({ user: null, initialized: true, loading: false, error: null });
    }
  },

  async login(credentials) {
    set({ loading: true, error: null });
    try {
      const user = await loginUser(credentials);
      set({ user, initialized: true, loading: false, error: null });
      return user;
    } catch (err) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Sign in failed.';
      set({ loading: false, error: msg });
      throw new Error(msg);
    }
  },

  async register(payload) {
    set({ loading: true, error: null });
    try {
      const user = await registerUser(payload);
      set({ user, initialized: true, loading: false, error: null });
      return user;
    } catch (err) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Registration failed.';
      set({ loading: false, error: msg });
      throw new Error(msg);
    }
  },

  async logout() {
    set({ loading: true, error: null });
    try {
      await logoutUser();
    } finally {
      set({ user: null, loading: false, error: null });
    }
  },
}));
