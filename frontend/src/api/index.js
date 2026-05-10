import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 30000,
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout()
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────
export const authApi = {
  register: (data) => api.post('/api/auth/register', data),
  login: (email, password) =>
    api.post('/api/auth/login', new URLSearchParams({ username: email, password }), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    }),
  me: () => api.get('/api/auth/me'),
}

// ── Vendor ────────────────────────────────────
export const vendorApi = {
  getProfile: () => api.get('/api/vendor/profile'),
  updateProfile: (data) => api.patch('/api/vendor/profile', data),
  getDashboard: () => api.get('/api/vendor/dashboard'),
  getMyProducts: () => api.get('/api/vendor/products'),
}

// ── Onboarding ────────────────────────────────
export const onboardingApi = {
  start: (description) => api.post('/api/onboarding/start', { description }),
  answer: (session_id, answer) => api.post('/api/onboarding/answer', { session_id, answer }),
  uploadImage: (sessionId, file) => {
    const form = new FormData()
    form.append('file', file)
    form.append('session_id', sessionId)
    return api.post('/api/onboarding/upload-image', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      params: { session_id: sessionId },
    })
  },
  getSession: (id) => api.get(`/api/onboarding/session/${id}`),
}

// ── Vision ────────────────────────────────────
export const visionApi = {
  analyze: (file) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/api/vision/analyze', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
}

// ── ML ────────────────────────────────────────
export const mlApi = {
  predict: (data) => api.post('/api/ml/predict', data),
  getInsights: (productId) => api.get(`/api/ml/insights/${productId}`),
}

// ── Listing ───────────────────────────────────
export const listingApi = {
  generate: (data) => api.post('/api/listing/generate', data),
}

// ── Marketplace ───────────────────────────────
export const marketplaceApi = {
  getProducts: (params) => api.get('/api/marketplace/products', { params }),
  getCategories: () => api.get('/api/marketplace/categories'),
  getVendors: (params) => api.get('/api/marketplace/vendors', { params }),
  getVendorStorefront: (vendorId) => api.get(`/api/marketplace/vendors/${vendorId}`),
}

// ── AI Business Advisor ───────────────────────
export const advisorApi = {
  /**
   * Returns a ReadableStream of SSE chunks.
   * Usage: const stream = await advisorApi.chat(...)
   *        Read with a reader loop.
   */
  chat: (message, product_context, conversation_history, token) =>
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/advisor/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ message, product_context, conversation_history }),
    }),
}

export default api
