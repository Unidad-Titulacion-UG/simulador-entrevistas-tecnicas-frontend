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
  is_active: boolean
  last_login_at: string | null
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface UserActionResponse {
  message: string
  code: string
  user: ManagedUser
}

export interface UserUpdateRequest {
  name?: string
  last_name?: string
  username?: string
  role?: UserRole
}

export type QuestionArea = 'fundamentos_desarrollo_web' | 'logica_programacion' | 'bases_de_datos'
export type QuestionDifficulty = 'junior' | 'semi_senior' | 'senior'
export type QuestionType =
  | 'true_false'
  | 'single_choice'
  | 'multiple_choice'
  | 'fill_blanks'
  | 'matching'
  | 'ordering'
  | 'code_prediction'
export type QuestionStatus = 'draft' | 'published' | 'inactive'

export interface Question {
  id: number
  title: string
  statement: string
  area: QuestionArea
  difficulty: QuestionDifficulty
  question_type: QuestionType
  time_limit_seconds: number
  total_score: number
  explanation: string
  configuration: Record<string, unknown>
  status: QuestionStatus
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface QuestionListItem {
  id: number
  title: string
  area: QuestionArea
  difficulty: QuestionDifficulty
  question_type: QuestionType
  status: QuestionStatus
  total_score: number
  time_limit_seconds: number
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface QuestionPayload {
  title: string
  statement: string
  area: QuestionArea
  difficulty: QuestionDifficulty
  question_type: QuestionType
  time_limit_seconds: number
  total_score: number
  explanation: string
  configuration: Record<string, unknown>
}

export interface QuestionMessageResponse {
  message: string
  code: string
  question: Question
}
