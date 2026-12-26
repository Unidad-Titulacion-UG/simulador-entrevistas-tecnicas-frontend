import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { i18n } from '@/i18n'

export const TOKEN_STORAGE_KEY = 'simulador-entrevistas.token'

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
