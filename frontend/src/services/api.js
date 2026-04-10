import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: (email, password) =>
    api.post('/auth/register', { email, password }),
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
};

// Preferences API
export const preferencesApi = {
  getAll: () => api.get('/preferences'),
  add: (filamentName) => api.post('/preferences', { filamentName }),
  delete: (id) => api.delete(`/preferences/${id}`),
};

// Stock API
export const stockApi = {
  getAll: () => api.get('/stock'),
  getCatalog: () => api.get('/stock/catalog'),
  checkAvailability: (preferences) =>
    api.get('/stock/matching', { params: { preferences } }),
};

// Automation API
export const automationApi = {
  getSettings: () => api.get('/automation'),
  updateSettings: (enabled, minAvailableCount) =>
    api.put('/automation', { enabled, minAvailableCount }),
};

export default api;