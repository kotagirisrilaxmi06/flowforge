import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const getTemplates = () => api.get('/templates');
export const getTemplate = (id) => api.get(`/templates/${id}`);
export const createTemplate = (data) => api.post('/templates', data);
export const updateTemplate = (id, data) => api.put(`/templates/${id}`, data);
export const deleteTemplate = (id) => api.delete(`/templates/${id}`);

export const getRequests = (params) => api.get('/requests', { params });
export const getRequest = (id) => api.get(`/requests/${id}`);
export const createRequest = (data) => api.post('/requests', data);
export const transitionRequest = (id, data) => api.post(`/requests/${id}/transition`, data);
export const addComment = (id, data) => api.post(`/requests/${id}/comments`, data);
export const getStats = () => api.get('/requests/stats/summary');

export const getAuditLogs = (requestId) => api.get(`/audit/${requestId}`);
