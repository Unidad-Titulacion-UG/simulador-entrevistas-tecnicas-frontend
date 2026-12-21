export type UserRole = 'admin' | 'student'

export interface AuthenticatedUser {
  id: number
  name: string
  last_name: string
  username: string
  email: string
  role: UserRole | string
}

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  name: string
  last_name: string
  username: string
  email: string
  password: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
}
