import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const authData = localStorage.getItem('mindcare-auth')
    if (authData) {
      try {
        const { state } = JSON.parse(authData)
        if (state?.accessToken) {
          config.headers.Authorization = `Bearer ${state.accessToken}`
        }
      } catch {
        // Invalid auth data
      }
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // If 401 and not already retried, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const authData = localStorage.getItem('mindcare-auth')
        if (authData) {
          const { state } = JSON.parse(authData)
          if (state?.refreshToken) {
            const response = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
              refresh: state.refreshToken,
            })

            const newAccessToken = response.data.data.access

            // Update stored token
            const newState = {
              ...state,
              accessToken: newAccessToken,
            }
            localStorage.setItem(
              'mindcare-auth',
              JSON.stringify({ state: newState })
            )

            // Retry original request
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
            return api(originalRequest)
          }
        }
      } catch {
        // Refresh failed, clear auth and redirect to login
        localStorage.removeItem('mindcare-auth')
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  }
)

// API helper functions
export const apiGet = <T>(url: string, params?: object) =>
  api.get<{ success: boolean; data: T }>(url, { params })

export const apiPost = <T>(url: string, data?: object) =>
  api.post<{ success: boolean; data: T }>(url, data)

export const apiPatch = <T>(url: string, data?: object) =>
  api.patch<{ success: boolean; data: T }>(url, data)

export const apiDelete = <T>(url: string) =>
  api.delete<{ success: boolean; data: T }>(url)
