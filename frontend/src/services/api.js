import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle auth errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// Slots
export const slotsAPI = {
  getAvailable: (params) => api.get('/slots/available', { params }),
  getMySlots: (params) => api.get('/slots/my-slots', { params }),
  getFacultyList: () => api.get('/slots/faculty-list'),
  create: (data) => api.post('/slots', data),
  update: (slotId, data) => api.put(`/slots/${slotId}`, data),
  delete: (slotId) => api.delete(`/slots/${slotId}`),
};

// Appointments
export const appointmentsAPI = {
  book: (data) => api.post('/appointments', data),
  getMy: (params) => api.get('/appointments/my', { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  cancel: (id, data) => api.put(`/appointments/${id}/cancel`, data),
};

// Notifications
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  markRead: () => api.put('/notifications/mark-read'),
};

// Admin
export const adminAPI = {
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUser: (userId) => api.put(`/admin/users/${userId}/toggle-active`),
  getStats: () => api.get('/admin/stats'),
  getAppointments: (params) => api.get('/admin/appointments', { params }),
};

export default api;
