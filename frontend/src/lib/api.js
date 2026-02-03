import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  googleCallback: (googleId, email, name, picture) =>
    api.post('/auth/google/callback', { googleId, email, name, picture }),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// Events endpoints
export const eventsAPI = {
  getEvents: (params) => api.get('/events', { params }),
  getEvent: (id) => api.get(`/events/${id}`),
  subscribe: (eventId, email, consentGiven) =>
    api.post(`/events/${eventId}/subscribe`, { email, consentGiven }),
  getStats: () => api.get('/events/stats/summary'),
};

// Admin endpoints
export const adminAPI = {
  getEvents: (params) => api.get('/admin/events', { params }),
  updateEvent: (id, data) => api.patch(`/admin/events/${id}`, data),
  importEvent: (id, notes) => api.post(`/admin/events/${id}/import`, { notes }),
  deleteEvent: (id) => api.delete(`/admin/events/${id}`),
  triggerScrape: () => api.post('/admin/scrape'),
  getScrapingLogs: (params) => api.get('/admin/scraping-logs', { params }),
  getSubscribers: (params) => api.get('/admin/subscribers', { params }),
  getDashboard: () => api.get('/admin/dashboard'),
};

// Email endpoints
export const emailAPI = {
  verify: (token) => api.get(`/emails/verify/${token}`),
  unsubscribe: (id) => api.post(`/emails/unsubscribe/${id}`),
};

export default api;
