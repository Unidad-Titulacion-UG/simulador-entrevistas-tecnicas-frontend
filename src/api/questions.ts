import { apiClient } from './client'
import type { Question, QuestionListItem, QuestionMessageResponse, QuestionPayload } from '@/types/api'

export interface QuestionFilters {
  status?: string
  area?: string
  difficulty?: string
  question_type?: string
  search?: string
  include_deleted?: boolean
  order_by?: string
  order_dir?: string
}

export const questionsApi = {
  async list(filters: QuestionFilters = {}): Promise<QuestionListItem[]> {
    const { data } = await apiClient.get<QuestionListItem[]>('/admin/questions', { params: filters })
    return data
  },
  async get(id: number, includeDeleted = false): Promise<Question> {
    const { data } = await apiClient.get<Question>(`/admin/questions/${id}`, { params: { include_deleted: includeDeleted } })
    return data
  },
  async create(payload: QuestionPayload): Promise<QuestionMessageResponse> {
    const { data } = await apiClient.post<QuestionMessageResponse>('/admin/questions', payload)
    return data
  },
  async update(id: number, payload: Partial<QuestionPayload>): Promise<QuestionMessageResponse> {
    const { data } = await apiClient.patch<QuestionMessageResponse>(`/admin/questions/${id}`, payload)
    return data
  },
  async duplicate(id: number): Promise<QuestionMessageResponse> {
    const { data } = await apiClient.post<QuestionMessageResponse>(`/admin/questions/${id}/duplicate`)
    return data
  },
  async publish(id: number): Promise<QuestionMessageResponse> {
    const { data } = await apiClient.post<QuestionMessageResponse>(`/admin/questions/${id}/publish`)
    return data
  },
  async deactivate(id: number): Promise<QuestionMessageResponse> {
    const { data } = await apiClient.post<QuestionMessageResponse>(`/admin/questions/${id}/deactivate`)
    return data
  },
  async remove(id: number): Promise<QuestionMessageResponse> {
    const { data } = await apiClient.delete<QuestionMessageResponse>(`/admin/questions/${id}`)
    return data
  },
  async restore(id: number): Promise<QuestionMessageResponse> {
    const { data } = await apiClient.post<QuestionMessageResponse>(`/admin/questions/${id}/restore`)
    return data
  },
}
