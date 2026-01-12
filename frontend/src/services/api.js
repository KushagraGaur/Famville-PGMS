import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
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

// Handle token expiration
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

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  getCurrentUser: () => api.get('/auth/me')
};

export const tenantAPI = {
  getProfile: () => api.get('/tenants/profile'),
  completeOnboarding: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (key === 'rentAgreement' || key === 'governmentId') {
        formData.append(key, data[key]);
      } else {
        formData.append(key, data[key]);
      }
    });
    return api.post('/tenants/onboarding', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};

export const ticketAPI = {
  getTickets: () => api.get('/tickets'),
  createTicket: (data) => api.post('/tickets', data),
  getTicketById: (id) => api.get(`/tickets/${id}`),
  addComment: (id, text) => api.post(`/tickets/${id}/comments`, { text })
};

export const slotAPI = {
  getAvailableSlots: (date) => api.get(`/slots/available/${date}`),
  bookSlot: (id) => api.post(`/slots/book/${id}`),
  cancelBooking: (id) => api.post(`/slots/cancel/${id}`)
};

export const adminAPI = {
  getTenants: () => api.get('/admin/tenants'),
  getTenantById: (id) => api.get(`/admin/tenants/${id}`),
  updateVerification: (id, data) => api.put(`/admin/tenants/${id}/verification`, data),
  getTickets: (params) => api.get('/admin/tickets', { params }),
  updateTicketStatus: (id, status) => api.put(`/admin/tickets/${id}/status`, { status }),
  getSlots: (params) => api.get('/admin/slots', { params }),
  generateSlots: (date) => api.post(`/slots/generate/${date}`)
};

export default api;