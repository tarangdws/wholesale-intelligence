import axios from 'axios';

// Use environment variable for production, fallback to proxy for local dev
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials).then(res => res.data),
  register: (data) => {
    if (data instanceof FormData) {
      return api.post('/auth/register', data, { headers: { 'Content-Type': 'multipart/form-data' } }).then(res => res.data);
    }
    return api.post('/auth/register', data).then(res => res.data);
  },
  me: () => api.get('/auth/me').then(res => res.data),
};

export const productApi = {
  getAll: (params) => api.get('/products', { params }).then(res => res.data),
  getById: (id) => api.get(`/products/${id}`).then(res => res.data),
  getHistory: (id) => api.get(`/products/${id}/history`).then(res => res.data),
  create: (data) => api.post('/products', data).then(res => res.data),
  update: (id, data) => api.patch(`/products/${id}`, data).then(res => res.data),
  delete: (id) => api.delete(`/products/${id}`).then(res => res.data),
};

export const supplierApi = {
  getAll: (params) => api.get('/suppliers', { params }).then(res => res.data),
  getById: (id) => api.get(`/suppliers/${id}`).then(res => res.data),
  create: (data) => api.post('/suppliers', data).then(res => res.data),
  update: (id, data) => api.patch(`/suppliers/${id}`, data).then(res => res.data),
};

export const purchaseBillApi = {
  getAll: (params) => api.get('/purchase-bills', { params }).then(res => res.data),
  getById: (id) => api.get(`/purchase-bills/${id}`).then(res => res.data),
  create: (data) => api.post('/purchase-bills', data).then(res => res.data),
  confirm: (id) => api.post(`/purchase-bills/${id}/confirm`).then(res => res.data),
  cancel: (id) => api.post(`/purchase-bills/${id}/cancel`).then(res => res.data),
  scanBills: (files) => {
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }
    return api.post('/purchase-bills/scan', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data);
  },
  confirmScanImport: (id, documents) => api.post(`/purchase-bills/scan/${id}/confirm`, { documents }).then(res => res.data),
};

export const settingsApi = {
  updateProfile: (data) => api.post('/settings/profile', data).then(res => res.data),
  updateBusiness: (data) => api.post('/settings/business', data).then(res => res.data),
  deleteAccount: () => api.delete('/settings/account').then(res => res.data),
};

export const reportsApi = {
  getOverview: () => api.get('/reports/overview').then(res => res.data),
};

export const searchApi = {
  global: (q) => api.get('/search', { params: { q } }).then(res => res.data),
};

export default api;
