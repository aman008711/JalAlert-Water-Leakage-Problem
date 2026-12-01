import axios from 'axios'

const TOKEN_KEY = 'jalalert_token'
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

let unauthorizedHandler = null

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler
}

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY)
export const setStoredToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const removeStoredToken = () => localStorage.removeItem(TOKEN_KEY)

// Attach JWT bearer token to every outgoing request
api.interceptors.request.use(
  (config) => {
    const token = getStoredToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Normalize 401 handling for expired/invalid tokens
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const requestUrl = error?.config?.url || ''

    // Only auto-logout on 401 for authenticated endpoints (not login/register attempts)
    if (
      status === 401 &&
      !requestUrl.includes('/auth/login') &&
      !requestUrl.includes('/auth/register') &&
      !requestUrl.includes('/municipal-admin/login') &&
      !requestUrl.includes('/municipal-admin/setup')
    ) {
      removeStoredToken()
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler()
      }
    }

    return Promise.reject(error)
  }
)

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  getMe: () => api.get('/auth/me')
}

export const complaintAPI = {
  create: (formData) =>
    api.post('/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  getMyComplaints: () => api.get('/complaints/my'),
  getById: (id) => api.get(`/complaints/${id}`)
}

export const adminAPI = {
  getAllComplaints: (params = {}) => api.get('/admin/complaints', { params }),
  updateStatus: (id, data) => {
    const isFormData = data instanceof FormData
    return api.put(
      `/admin/complaints/${id}/status`,
      data,
      isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined
    )
  },
  assignWorker: (id, assignedWorker) =>
    api.put(`/admin/complaints/${id}/assign`, { assignedWorker }),
  addInternalNote: (id, note) =>
    api.post(`/admin/complaints/${id}/notes`, { note }),
  getDashboardStats: () => api.get('/admin/dashboard')
}

export const municipalAdminAPI = {
  getSetupStatus: () => api.get('/municipal-admin/setup-status'),
  setupInitialAccount: (payload) => api.post('/municipal-admin/setup', payload),
  login: (payload) => api.post('/municipal-admin/login', payload),
  getDashboardStats: () => api.get('/municipal-admin/dashboard'),
  getAllAdmins: () => api.get('/municipal-admin/admins'),
  createAdmin: (payload) => api.post('/municipal-admin/admins', payload),
  toggleAdminStatus: (id, isActive) =>
    api.patch(`/municipal-admin/admins/${id}/status`, { isActive }),
  deleteAdmin: (id) => api.delete(`/municipal-admin/admins/${id}`),
  getAllComplaints: (params = {}) => api.get('/municipal-admin/complaints', { params }),
  getComplaintById: (id) => api.get(`/municipal-admin/complaints/${id}`)
}
