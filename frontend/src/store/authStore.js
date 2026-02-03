import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token') || null,
  isLoading: false,
  isAuthenticated: !!localStorage.getItem('token'),

  // Initialize user from localStorage
  initialize: async () => {
    set({ isLoading: true });
    const token = localStorage.getItem('token');
    if (token) {
      try {
        // Verify token is still valid
        set({ isLoading: false, isAuthenticated: true });
      } catch (error) {
        localStorage.removeItem('token');
        set({ isLoading: false, isAuthenticated: false, token: null });
      }
    } else {
      set({ isLoading: false });
    }
  },

  // Set user after Google login
  setUser: (user, token) => {
    localStorage.setItem('token', token);
    set({
      user,
      token,
      isAuthenticated: true,
    });
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

  // Set loading state
  setLoading: (isLoading) => set({ isLoading }),
}));
