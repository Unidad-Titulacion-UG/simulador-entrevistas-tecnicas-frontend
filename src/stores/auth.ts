import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { TOKEN_STORAGE_KEY } from '@/api/client'
import { authApi } from '@/api/auth'
import type { AuthenticatedUser, LoginRequest } from '@/types/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem(TOKEN_STORAGE_KEY))
  const user = ref<AuthenticatedUser | null>(null)

  const isAuthenticated = computed(() => Boolean(token.value))

  function setToken(newToken: string | null): void {
    token.value = newToken

    if (newToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, newToken)
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  }

  async function login(credentials: LoginRequest): Promise<void> {
    const response = await authApi.login(credentials)
    setToken(response.access_token)
  }

  async function loadUser(): Promise<AuthenticatedUser> {
    const currentUser = await authApi.me()
    user.value = currentUser
    return currentUser
  }

  function logout(): void {
    user.value = null
    setToken(null)
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    loadUser,
    logout,
  }
})
