import axios from 'axios'
import { clearToken, getToken } from './token'

export const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
).replace(/\/+$/, '')

export const AUTH_UNAUTHORIZED_EVENT = 'shopsphere:unauthorized'

// These endpoints legitimately answer 401 for bad credentials; a 401 there
// means "wrong password", not "session expired".
const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/register']

const api = axios.create({
  baseURL: API_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = getToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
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

    const url = error.config?.url ?? ''
    const isPublicAuthCall = PUBLIC_AUTH_PATHS.some((path) =>
      url.includes(path),
    )

    if (normalized.status === 401 && !isPublicAuthCall) {
      clearToken()

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT))
      }
    }

    return Promise.reject(error)
  },
)

export default api
