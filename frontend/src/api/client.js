import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  console.log(`API Request: ${config.method.toUpperCase()} ${config.url}`);
  console.log(`Token: ${token ? token.substring(0, 20) + '...' : 'NOT FOUND'}`);
  
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Handle response errors
api.interceptors.response.use(
  (response) => {
    console.log(`Response: ${response.status}`);
    return response;
  },
  (error) => {
    console.error(`Error: ${error.response?.status} - ${error.response?.data?.message}`);
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (username, email, password) =>
    api.post('/auth/register', { username, email, password }),
  login: (username, password) =>
    api.post('/auth/login', { username, password }),
};

// Feedback endpoints
export const feedbackAPI = {
  submit: (title, content, category, rating, is_anonymous) =>
    api.post('/feedback/submit', { title, content, category, rating, is_anonymous }),
  getList: (page = 1, per_page = 10) =>
    api.get('/feedback/list', { params: { page, per_page } }),
  getOne: (feedbackId) =>
    api.get(`/feedback/${feedbackId}`),
};

// Analytics endpoints
export const analyticsAPI = {
  getSummary: () =>
    api.get('/analytics/summary'),
  getByCategory: () =>
    api.get('/analytics/by-category'),
  getTimeline: (days = 30) =>
    api.get('/analytics/timeline', { params: { days } }),
  getAllFeedbacks: (page = 1, category = '', sentiment = '', per_page = 10) =>
    api.get('/analytics/all-feedbacks', { 
      params: { 
        page, 
        per_page,
        ...(category && { category }),
        ...(sentiment && { sentiment })
      } 
    }),
};

// Admin endpoints
export const adminAPI = {
  adminLogin: (username, password) =>
    api.post('/admin/admin-login', { username, password }),
  getAllUsers: (page = 1, per_page = 10) =>
    api.get('/admin/users', { params: { page, per_page } }),
  changeUserRole: (userId, role) =>
    api.put(`/admin/users/${userId}/role`, { role }),
  toggleUserStatus: (userId) =>
    api.put(`/admin/users/${userId}/toggle-status`),
};

export default api;

