import { apiClient } from './client'
import type { ManagedUser, RegisterRequest, RegisterResponse, UserActionResponse, UserUpdateRequest } from '@/types/api'

export const usersApi = {
  async list(includeDeleted = false): Promise<ManagedUser[]> {
    const { data } = await apiClient.get<ManagedUser[]>('/users', {
      params: { include_deleted: includeDeleted },
    })
    return data
  },

  async create(userData: RegisterRequest): Promise<RegisterResponse> {
    const { data } = await apiClient.post<RegisterResponse>('/users', userData)
    return data
  },

  async update(id: number, userData: UserUpdateRequest): Promise<ManagedUser> {
    const { data } = await apiClient.patch<ManagedUser>(`/users/${id}`, userData)
    return data
  },

  async updateStatus(id: number, isActive: boolean): Promise<ManagedUser> {
    const { data } = await apiClient.patch<ManagedUser>(`/users/${id}/status`, {
      is_active: isActive,
    })
    return data
  },

  async remove(id: number): Promise<UserActionResponse> {
    const { data } = await apiClient.delete<UserActionResponse>(`/users/${id}`)
    return data
  },

  async restore(id: number): Promise<UserActionResponse> {
    const { data } = await apiClient.post<UserActionResponse>(`/users/${id}/restore`)
    return data
  },
}
