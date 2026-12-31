import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { i18n } from '@/i18n'

export const TOKEN_STORAGE_KEY = 'simulador-entrevistas.token'
export const AUTH_EXPIRED_EVENT = 'auth:expired'

const publicAuthPaths = [
  '/auth/login',
  '/auth/verify-email',
  '/auth/forgot-password',
  '/auth/verify-reset-token',
  '/auth/reset-password',
]

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    config.headers['Accept-Language'] = i18n.global.locale.value
    return config
  },
  (error: AxiosError) => Promise.reject(error),
)

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status
    const requestUrl = String(error.config?.url ?? '')
    const isPublicAuthRequest = publicAuthPaths.some((path) => requestUrl.includes(path))

    if (status === 401 && !isPublicAuthRequest) {
      const hadToken = Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      if (hadToken) {
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
      }
    }

    return Promise.reject(error)
  },
)
