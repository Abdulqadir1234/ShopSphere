import { create } from 'zustand'
import api, { AUTH_UNAUTHORIZED_EVENT } from '../lib/api'
import { clearToken, getToken, setToken } from '../lib/token'

let initPromise = null

export const useAuthStore = create((set, get) => ({
  user: null,
  token: getToken(),
  status: getToken() ? 'loading' : 'guest',
  initialized: false,

  initialize: async () => {
    if (get().initialized) {
      return
    }

    if (initPromise) {
      return initPromise
    }

    if (!getToken()) {
      set({ user: null, token: null, status: 'guest', initialized: true })
      return
    }

    set({ status: 'loading' })

    initPromise = api
      .get('/auth/me')
      .then(({ data }) => {
        set({
          user: data.data,
          token: getToken(),
          status: 'authenticated',
          initialized: true,
        })
      })
      .catch(() => {
        clearToken()
        set({ user: null, token: null, status: 'guest', initialized: true })
      })
      .finally(() => {
        initPromise = null
      })

    return initPromise
  },

  login: async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    const { user, token } = data.data

    setToken(token)
    set({ user, token, status: 'authenticated', initialized: true })

    return user
  },

  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload)
    const { user, token } = data.data

    setToken(token)
    set({ user, token, status: 'authenticated', initialized: true })

    return user
  },

  logout: async () => {
    try {
      if (getToken()) {
        await api.post('/auth/logout')
      }
    } catch {
      // The token may already be invalid; the local session is cleared either way.
    } finally {
      get().clearAuth()
    }
  },

  updateProfile: async (payload) => {
    const { data } = await api.patch('/account/profile', payload)
    set({ user: data.data })

    return data.data
  },

  updatePassword: async (payload) => {
    const { data } = await api.put('/account/password', payload)

    return data.message
  },

  clearAuth: () => {
    clearToken()
    set({ user: null, token: null, status: 'guest', initialized: true })
  },
}))

if (typeof window !== 'undefined') {
  window.addEventListener(AUTH_UNAUTHORIZED_EVENT, () => {
    const { status, token, clearAuth } = useAuthStore.getState()

    if (status !== 'guest' || token) {
      clearAuth()
    }
  })
}
