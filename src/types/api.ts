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

export interface RegisterResponse {
  message: string
  code: string
  email_sent: boolean
  email_message: string
  email_code: string
  user: AuthenticatedUser & { is_email_verified: boolean }
}

export interface ManagedUser extends AuthenticatedUser {
  is_email_verified: boolean
  last_login_at: string | null
  created_at: string
  updated_at: string
}

export interface UserUpdateRequest {
  name?: string
  last_name?: string
  username?: string
  role?: UserRole
}
