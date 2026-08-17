import axios from 'axios';

// Dynamically use the host IP so mobile phones can connect to the backend
const api = axios.create({
  baseURL: `http://${window.location.hostname}:5000/api`,
});

// Interceptor to add auth token in the future
api.interceptors.request.use((config) => {
  // const token = localStorage.getItem('token');
  // if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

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

export const searchApi = {
  global: (q) => api.get('/search', { params: { q } }).then(res => res.data),
};

export default api;
