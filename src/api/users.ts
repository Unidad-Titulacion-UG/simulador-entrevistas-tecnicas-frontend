import { apiClient } from './client'
import type { ManagedUser, UserUpdateRequest } from '@/types/api'

export const usersApi = {
  async list(): Promise<ManagedUser[]> {
    const { data } = await apiClient.get<ManagedUser[]>('/users')
    return data
  },

  async update(id: number, userData: UserUpdateRequest): Promise<ManagedUser> {
    const { data } = await apiClient.patch<ManagedUser>(`/users/${id}`, userData)
    return data
  },

  async remove(id: number): Promise<void> {
    await apiClient.delete(`/users/${id}`)
  },
}
