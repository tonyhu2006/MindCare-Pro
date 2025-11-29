import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '@/lib/api'

interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  role: string
  avatar_url?: string
}

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
  
  // Actions
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  refreshAccessToken: () => Promise<void>
  setUser: (user: User) => void
}

interface RegisterData {
  email: string
  password: string
  password_confirm: string
  first_name: string
  last_name: string
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true })
        try {
          const response = await api.post('/auth/login/', { email, password })
          const data = response.data.data
          
          // Handle both token formats (tokens object or direct access/refresh)
          const accessToken = data.tokens?.access || data.access
          const refreshToken = data.tokens?.refresh || data.refresh
          
          set({
            user: data.user,
            accessToken,
            refreshToken,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      register: async (regData: RegisterData) => {
        set({ isLoading: true })
        try {
          const response = await api.post('/auth/register/', regData)
          const data = response.data.data
          
          // Handle both token formats
          const accessToken = data.tokens?.access || data.access
          const refreshToken = data.tokens?.refresh || data.refresh
          
          set({
            user: data.user,
            accessToken,
            refreshToken,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        })
      },

      refreshAccessToken: async () => {
        const { refreshToken } = get()
        if (!refreshToken) {
          get().logout()
          return
        }

        try {
          const response = await api.post('/auth/refresh/', {
            refresh: refreshToken,
          })
          set({ accessToken: response.data.data.access })
        } catch {
          get().logout()
        }
      },

      setUser: (user: User) => {
        set({ user })
      },
    }),
    {
      name: 'mindcare-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
