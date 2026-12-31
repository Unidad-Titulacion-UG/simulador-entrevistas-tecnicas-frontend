import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { AUTH_EXPIRED_EVENT, TOKEN_STORAGE_KEY } from '@/api/client'
import { authApi } from '@/api/auth'
import type { AuthenticatedUser, LoginRequest } from '@/types/api'

function getTokenExp(token: string): number | null {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
    const json = JSON.parse(atob(padded)) as { exp?: unknown }
    return typeof json.exp === 'number' ? json.exp : null
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem(TOKEN_STORAGE_KEY))
  const user = ref<AuthenticatedUser | null>(null)
  let expiryTimer: number | null = null

  const isAuthenticated = computed(() => Boolean(token.value))

  function clearExpiryTimer(): void {
    if (expiryTimer !== null) {
      window.clearTimeout(expiryTimer)
      expiryTimer = null
    }
  }

  function clearSession(): void {
    clearExpiryTimer()
    user.value = null
    token.value = null
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  }

  function notifyExpired(): void {
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
  }

  function scheduleExpiryCheck(newToken: string | null): void {
    clearExpiryTimer()
    if (!newToken) return

    const exp = getTokenExp(newToken)
    if (!exp) return

    const ms = exp * 1000 - Date.now()
    if (ms <= 0) {
      clearSession()
      window.setTimeout(notifyExpired, 0)
      return
    }

    expiryTimer = window.setTimeout(() => {
      const hadSession = Boolean(token.value) || Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
      clearSession()
      if (hadSession) notifyExpired()
    }, ms)
  }

  function ensureValidSession(): void {
    const current = token.value ?? localStorage.getItem(TOKEN_STORAGE_KEY)
    if (!current) return
    const exp = getTokenExp(current)
    if (!exp) {
      scheduleExpiryCheck(current)
      return
    }
    if (exp * 1000 <= Date.now()) {
      const hadSession = Boolean(token.value) || Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
      clearSession()
      if (hadSession) notifyExpired()
      return
    }
    scheduleExpiryCheck(current)
  }

  function setToken(newToken: string | null): void {
    token.value = newToken

    if (newToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, newToken)
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
    }

    scheduleExpiryCheck(newToken)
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
    clearSession()
  }

  ensureValidSession()

  return {
    token,
    user,
    isAuthenticated,
    login,
    loadUser,
    logout,
    ensureValidSession,
  }
})
