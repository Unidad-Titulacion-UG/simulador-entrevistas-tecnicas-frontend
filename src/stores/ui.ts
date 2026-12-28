import { ref } from 'vue'
import { defineStore } from 'pinia'

export type AuthModal = 'login' | 'register' | 'forgot' | null

export const useUiStore = defineStore('ui', () => {
  const authModal = ref<AuthModal>(null)
  const verifyEmailToken = ref<string | null>(null)
  const resetPasswordToken = ref<string | null>(null)

  function openAuthModal(modal: Exclude<AuthModal, null>): void {
    authModal.value = modal
  }

  function closeAuthModal(): void {
    authModal.value = null
  }

  function openVerifyEmailModal(token: string): void {
    verifyEmailToken.value = token
  }

  function closeVerifyEmailModal(): void {
    verifyEmailToken.value = null
  }

  function openResetPasswordModal(token: string): void {
    resetPasswordToken.value = token
  }

  function closeResetPasswordModal(): void {
    resetPasswordToken.value = null
  }

  return {
    authModal,
    verifyEmailToken,
    resetPasswordToken,
    openAuthModal,
    closeAuthModal,
    openVerifyEmailModal,
    closeVerifyEmailModal,
    openResetPasswordModal,
    closeResetPasswordModal,
  }
})
