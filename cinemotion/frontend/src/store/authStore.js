import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import axios from 'axios'

axios.defaults.baseURL = '/api'

export const useAuthStore = create(persist((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (email, password) => {
    set({ isLoading: true })
    try {
      const { data } = await axios.post('/auth/login', { email, password })
      axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
      set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false })
      return { success: true }
    } catch (err) {
      set({ isLoading: false })
      return { success: false, error: err.response?.data?.message || 'Login failed' }
    }
  },

  register: async (email, password, name) => {
    set({ isLoading: true })
    try {
      const { data } = await axios.post('/auth/register', { email, password, name })
      axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`
      set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false })
      return { success: true }
    } catch (err) {
      set({ isLoading: false })
      return { success: false, error: err.response?.data?.message || 'Registration failed' }
    }
  },

  logout: () => {
    delete axios.defaults.headers.common['Authorization']
    set({ user: null, token: null, isAuthenticated: false })
  },

  // Demo mode: auto-login without backend
  demoLogin: () => {
    set({
      user: { id: 'demo', name: 'Demo User', email: 'demo@cinemotion.ai', plan: 'pro', credits: 4820 },
      token: 'demo-token',
      isAuthenticated: true
    })
  }
}), {
  name: 'cinemotion-auth',
  partialize: (s) => ({ user: s.user, token: s.token, isAuthenticated: s.isAuthenticated })
}))
