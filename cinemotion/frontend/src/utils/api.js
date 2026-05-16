import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api`
    : '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT from localStorage
api.interceptors.request.use((config) => {
  try {
    const auth = JSON.parse(localStorage.getItem('cinemotion-auth') || '{}')
    const token = auth?.state?.token
    if (token) config.headers.Authorization = `Bearer ${token}`
  } catch {}
  return config
})

// Global error handling
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status
    if (status === 401) {
      localStorage.removeItem('cinemotion-auth')
      window.location.href = '/auth'
    }
    return Promise.reject(err)
  }
)

// ── Generation API ───────────────────────────────────────────────────────────
export const generationApi = {
  start: (params) => api.post('/generate', params),
  status: (jobId) => api.get(`/generate/status/${jobId}`),
  download: (jobId) => api.get(`/generate/download/${jobId}`),
  cancel: (jobId) => api.delete(`/generate/cancel/${jobId}`),
  batch: (jobs) => api.post('/generate/batch', { jobs }),
  queue: () => api.get('/generate/queue'),
  history: (page = 1, limit = 20) =>
    api.get(`/generate/history?page=${page}&limit=${limit}`),
}

// ── Upload API ────────────────────────────────────────────────────────────────
export const uploadApi = {
  media: (file, onProgress) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/upload/media', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress) onProgress(Math.round((e.loaded / e.total) * 100))
      },
    })
  },
  multi: (files) => {
    const form = new FormData()
    files.forEach((f) => form.append('files', f))
    return api.post('/upload/multi', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  delete: (filename) => api.delete(`/upload/${filename}`),
}

// ── Projects API ──────────────────────────────────────────────────────────────
export const projectsApi = {
  list: () => api.get('/projects'),
  create: (data) => api.post('/projects', data),
  get: (id) => api.get(`/projects/${id}`),
  update: (id, data) => api.patch(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
}

// ── Auth API ──────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (email, password, name) =>
    api.post('/auth/register', { email, password, name }),
  me: () => api.get('/auth/me'),
}

// ── Admin API ─────────────────────────────────────────────────────────────────
export const adminApi = {
  stats: () => api.get('/admin/stats'),
  jobs: () => api.get('/admin/jobs'),
  users: () => api.get('/admin/users'),
}

export default api
