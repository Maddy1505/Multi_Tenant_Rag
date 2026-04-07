import axios from 'axios'
import toast from 'react-hot-toast'

const BASE_URL = import.meta.env.VITE_API_URL || 'https://api.neuralbase.io/v1'

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

// Response interceptor - handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const message = error?.response?.data?.message || error?.response?.data?.detail || error.message

    if (status === 401) {
      localStorage.removeItem('nb_token')
      localStorage.removeItem('nb_user')
      delete api.defaults.headers.common['Authorization']
      window.location.href = '/login'
    } else if (status === 422) {
      // Validation errors — let page handle
    } else if (status >= 500) {
      toast.error('Server error. Please try again.')
    }

    return Promise.reject(error)
  }
)

// ─── Auth ────────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post('/login', data),
  register: (data) => api.post('/register', data),
}

// ─── Documents ──────────────────────────────────────────
export const documentsAPI = {
  getAll: () => api.get('/documents'),
  upload: (formData, onProgress) =>
    api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) {
          onProgress(Math.round((e.loaded * 100) / e.total))
        }
      },
    }),
  delete: (id) => api.delete(`/documents/${id}`),
  getById: (id) => api.get(`/documents/${id}`),
}

// ─── Chat / RAG ──────────────────────────────────────────
export const chatAPI = {
  ask: (data) => api.post('/ask', data),
  getHistory: () => api.get('/chat/history'),
  clearHistory: () => api.delete('/chat/history'),
}

// ─── Analytics ──────────────────────────────────────────
export const analyticsAPI = {
  getUsage: () => api.get('/usage'),
  getQueryStats: (params) => api.get('/usage/queries', { params }),
  getTokenStats: (params) => api.get('/usage/tokens', { params }),
}

// ─── Dashboard ──────────────────────────────────────────
export const dashboardAPI = {
  getSummary: () => api.get('/dashboard/summary'),
  getActivity: () => api.get('/dashboard/activity'),
}

// ─── Mock helpers (used when API is not connected) ──────
export const MOCK_DELAY = (ms = 800) => new Promise((r) => setTimeout(r, ms))

export const mockData = {
  summary: {
    totalDocuments: 48,
    totalQueries: 2847,
    activeUsers: 12,
    avgResponseTime: '0.8s',
    documentsChange: +12,
    queriesChange: +23,
    usersChange: +3,
  },
  activity: [
    { id: 1, type: 'upload', user: 'Alice Chen', doc: 'Q4-Financial-Report.pdf', time: '2 min ago' },
    { id: 2, type: 'query', user: 'Bob Kumar', query: 'What are the revenue trends?', time: '5 min ago' },
    { id: 3, type: 'upload', user: 'Carol White', doc: 'Product-Roadmap-2025.docx', time: '12 min ago' },
    { id: 4, type: 'query', user: 'David Park', query: 'Summarize the key risks', time: '18 min ago' },
    { id: 5, type: 'upload', user: 'Eve Johnson', doc: 'Employee-Handbook.txt', time: '31 min ago' },
    { id: 6, type: 'query', user: 'Frank Liu', query: 'What is the refund policy?', time: '45 min ago' },
    { id: 7, type: 'upload', user: 'Grace Lee', doc: 'Legal-Contract-2025.pdf', time: '1 hr ago' },
    { id: 8, type: 'query', user: 'Henry Tang', query: 'List all compliance requirements', time: '2 hr ago' },
  ],
  documents: [
    { id: '1', name: 'Q4-Financial-Report.pdf', size: 2400000, type: 'application/pdf', status: 'indexed', uploadedAt: '2025-02-10T10:30:00Z', chunks: 142 },
    { id: '2', name: 'Product-Roadmap-2025.docx', size: 850000, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', status: 'indexed', uploadedAt: '2025-02-09T14:20:00Z', chunks: 67 },
    { id: '3', name: 'Employee-Handbook.txt', size: 120000, type: 'text/plain', status: 'processing', uploadedAt: '2025-02-09T09:15:00Z', chunks: 0 },
    { id: '4', name: 'Legal-Contract-2025.pdf', size: 1800000, type: 'application/pdf', status: 'indexed', uploadedAt: '2025-02-08T16:45:00Z', chunks: 89 },
    { id: '5', name: 'Market-Analysis-Report.pdf', size: 3200000, type: 'application/pdf', status: 'indexed', uploadedAt: '2025-02-07T11:00:00Z', chunks: 203 },
    { id: '6', name: 'Technical-Spec-v3.docx', size: 420000, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', status: 'failed', uploadedAt: '2025-02-06T08:30:00Z', chunks: 0 },
  ],
  queryTimeSeries: [
    { date: 'Jan 28', queries: 142, tokens: 48000 },
    { date: 'Jan 29', queries: 189, tokens: 62000 },
    { date: 'Jan 30', queries: 167, tokens: 55000 },
    { date: 'Jan 31', queries: 234, tokens: 78000 },
    { date: 'Feb 01', queries: 298, tokens: 95000 },
    { date: 'Feb 02', queries: 267, tokens: 89000 },
    { date: 'Feb 03', queries: 312, tokens: 104000 },
    { date: 'Feb 04', queries: 285, tokens: 97000 },
    { date: 'Feb 05', queries: 348, tokens: 116000 },
    { date: 'Feb 06', queries: 320, tokens: 107000 },
    { date: 'Feb 07', queries: 389, tokens: 130000 },
    { date: 'Feb 08', queries: 412, tokens: 138000 },
    { date: 'Feb 09', queries: 378, tokens: 126000 },
    { date: 'Feb 10', queries: 447, tokens: 149000 },
  ],
  usageStats: {
    totalTokens: 1240000,
    tokenLimit: 5000000,
    totalQueries: 2847,
    queryLimit: 10000,
    avgLatency: 820,
    p95Latency: 1840,
    topSources: [
      { name: 'Q4-Financial-Report.pdf', queries: 892 },
      { name: 'Product-Roadmap-2025.docx', queries: 634 },
      { name: 'Legal-Contract-2025.pdf', queries: 489 },
      { name: 'Market-Analysis-Report.pdf', queries: 412 },
      { name: 'Employee-Handbook.txt', queries: 287 },
    ],
    queryTypes: [
      { name: 'Summary', value: 38 },
      { name: 'Factual', value: 28 },
      { name: 'Analytical', value: 21 },
      { name: 'Comparison', value: 13 },
    ],
  },
}
