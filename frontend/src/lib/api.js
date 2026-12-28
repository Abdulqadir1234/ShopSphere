import axios from 'axios'

export const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
).replace(/\/+$/, '')

const api = axios.create({
  baseURL: API_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = {
      status: error.response?.status ?? null,
      message:
        error.response?.data?.message ||
        (error.code === 'ECONNABORTED'
          ? 'The request timed out. Please try again.'
          : error.request
            ? 'Unable to reach the server. Please check your connection.'
            : 'Something went wrong. Please try again.'),
      errors: error.response?.data?.errors ?? null,
    }

    error.normalized = normalized

    return Promise.reject(error)
  },
)

export default api
