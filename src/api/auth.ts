import { apiClient } from './client'
import type {
  AuthenticatedUser,
  LoginRequest,
  RegisterRequest,
  RegisterResponse,
  TokenResponse,
} from '@/types/api'

export const authApi = {
  async login(credentials: LoginRequest): Promise<TokenResponse> {
    const { data } = await apiClient.post<TokenResponse>('/auth/login', credentials)
    return data
  },

  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    const { data } = await apiClient.post<RegisterResponse>('/users', userData)
    return data
  },

  async me(): Promise<AuthenticatedUser> {
    const { data } = await apiClient.get<AuthenticatedUser>('/auth/me')
    return data
  },

  async verifyEmail(token: string): Promise<{ message: string; code: string }> {
    const { data } = await apiClient.post<{ message: string; code: string }>('/auth/verify-email', {
      token,
    })
    return data
  },

  async forgotPassword(email: string): Promise<{ message: string; code: string }> {
    const { data } = await apiClient.post<{ message: string; code: string }>(
      '/auth/forgot-password',
      { email },
    )
    return data
  },

  async verifyResetToken(token: string): Promise<{ valid: boolean }> {
    const { data } = await apiClient.post<{ valid: boolean }>('/auth/verify-reset-token', {
      token,
    })
    return data
  },

  async resetPassword(
    token: string,
    newPassword: string,
  ): Promise<{ message: string; code: string }> {
    const { data } = await apiClient.post<{ message: string; code: string }>(
      '/auth/reset-password',
      {
        token,
        new_password: newPassword,
      },
    )
    return data
  },
}

export { getErrorMessage, getSuccessMessage } from './errors'
