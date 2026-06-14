/**
 * API Client for Frontend
 * Handles all HTTP requests to backend
 */

import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication APIs
export const authAPI = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  refresh: (refreshToken) => apiClient.post('/auth/refresh', { refresh_token: refreshToken }),
  forgotPassword: (email) => apiClient.post('/auth/forgot-password', { email }),
  resetPassword: (token, newPassword) =>
    apiClient.post('/auth/reset-password', { token, new_password: newPassword })
};

// User APIs
export const userAPI = {
  getCurrentUser: () => apiClient.get('/users/me'),
  updateProfile: (data) => apiClient.put('/users/me', data),
  changePassword: (data) => apiClient.post('/users/me/change-password', data),
  enable2FA: () => apiClient.post('/users/me/2fa/enable'),
  verify2FA: (token, secret) => apiClient.post('/users/me/2fa/verify', { token, secret }),
  getActivityHistory: (limit = 20, offset = 0) =>
    apiClient.get(`/users/me/activity?limit=${limit}&offset=${offset}`)
};

// Email APIs
export const emailAPI = {
  getInbox: (limit = 20, offset = 0) => apiClient.get(`/emails/inbox?limit=${limit}&offset=${offset}`),
  getSent: (limit = 20, offset = 0) => apiClient.get(`/emails/sent?limit=${limit}&offset=${offset}`),
  getDrafts: (limit = 20, offset = 0) => apiClient.get(`/emails/drafts?limit=${limit}&offset=${offset}`),
  getEmail: (emailId) => apiClient.get(`/emails/${emailId}`),
  composeEmail: (data) => apiClient.post('/emails/compose', data),
  sendEmail: (data) => apiClient.post('/emails/send', data),
  replyEmail: (emailId, data) => apiClient.post(`/emails/${emailId}/reply`, data),
  forwardEmail: (emailId, data) => apiClient.post(`/emails/${emailId}/forward`, data),
  deleteEmail: (emailId) => apiClient.delete(`/emails/${emailId}`),
  markAsRead: (emailId, isRead) => apiClient.patch(`/emails/${emailId}/read`, { is_read: isRead }),
  starEmail: (emailId, isStarred) => apiClient.patch(`/emails/${emailId}/star`, { is_starred: isStarred }),
  searchEmails: (query, limit = 20, offset = 0) =>
    apiClient.get(`/emails/search/${query}?limit=${limit}&offset=${offset}`)
};

// Contact APIs
export const contactAPI = {
  getContacts: (limit = 20, offset = 0) => apiClient.get(`/contacts?limit=${limit}&offset=${offset}`),
  addContact: (data) => apiClient.post('/contacts', data),
  updateContact: (contactId, data) => apiClient.put(`/contacts/${contactId}`, data),
  deleteContact: (contactId) => apiClient.delete(`/contacts/${contactId}`),
  markFavorite: (contactId, favorite) => apiClient.patch(`/contacts/${contactId}/favorite`, { favorite })
};

// Voice APIs
export const voiceAPI = {
  processCommand: (data) => apiClient.post('/voice/command', data),
  getCommandHistory: (limit = 20, offset = 0) =>
    apiClient.get(`/voice/history?limit=${limit}&offset=${offset}`),
  getAvailableCommands: () => apiClient.get('/voice/commands'),
  createShortcut: (data) => apiClient.post('/voice/shortcuts', data),
  getUserShortcuts: () => apiClient.get('/voice/shortcuts')
};

// Admin APIs
export const adminAPI = {
  getAllUsers: (limit = 20, offset = 0) => apiClient.get(`/admin/users?limit=${limit}&offset=${offset}`),
  suspendUser: (userId, reason) => apiClient.patch(`/admin/users/${userId}/suspend`, { reason }),
  resetUserPassword: (userId) => apiClient.post(`/admin/users/${userId}/reset-password`),
  getSystemStats: () => apiClient.get('/admin/stats'),
  getAuditLogs: (limit = 20, offset = 0) =>
    apiClient.get(`/admin/audit-logs?limit=${limit}&offset=${offset}`),
  getActivityLogs: (limit = 20, offset = 0) =>
    apiClient.get(`/admin/activity-logs?limit=${limit}&offset=${offset}`)
};

export default apiClient;
