<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { KeyRound, X } from '@lucide/vue'
import { authApi, getErrorMessage } from '@/api/auth'
import AlertMessage from '@/components/AlertMessage.vue'
import ResetPasswordForm from '@/components/ResetPasswordForm.vue'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const ui = useUiStore()

const status = ref<'verifying' | 'verified' | 'form' | 'error'>('verifying')
const message = ref('')

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

async function verify(token: string): Promise<void> {
  status.value = 'verifying'
  message.value = ''

  if (!token) {
    status.value = 'error'
    message.value = t('auth.resetPassword.missingToken')
  } else {
    try {
      await authApi.verifyResetToken(token)
      status.value = 'verified'
      message.value = t('auth.resetPassword.verified')
    } catch (error: unknown) {
      status.value = 'error'
      message.value = getErrorMessage(error, t('auth.resetPassword.error'))
    }
  }

  if (status.value === 'verified') {
    await wait(3000)
    if (ui.resetPasswordToken === token && status.value === 'verified') {
      status.value = 'form'
    }
  } else if (status.value === 'error') {
    await wait(5000)
    if (ui.resetPasswordToken === token) {
      ui.closeResetPasswordModal()
    }
  }
}

watch(
  () => ui.resetPasswordToken,
  (token) => {
    if (token !== null) void verify(token)
  },
  { immediate: true },
)
</script>

<template>
  <Teleport to="body">
    <div
      v-if="ui.resetPasswordToken !== null"
      class="fixed inset-0 z-50 flex items-center justify-center px-4 py-4"
      role="dialog"
      aria-modal="true"
      :aria-label="t('auth.resetPassword.title')"
    >
      <button
        v-if="status === 'form'"
        type="button"
        class="absolute inset-0 bg-[#013972]/35"
        :aria-label="t('common.close')"
        @click="ui.closeResetPasswordModal()"
      />
      <div v-else class="absolute inset-0 bg-[#013972]/35" />

      <div class="relative z-10 w-full max-w-md border border-line border-t-2 border-t-brand-950 bg-white p-4 shadow-sm sm:p-6">
        <div class="mb-4 flex items-start justify-between gap-4 sm:mb-6">
          <div class="flex min-w-0 items-center gap-3">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-950 text-white">
              <KeyRound :size="18" />
            </div>
            <h2 class="text-lg font-semibold tracking-tight text-ink sm:text-xl">
              {{ t('auth.resetPassword.title') }}
            </h2>
          </div>
          <button
            v-if="status === 'form'"
            type="button"
            class="shrink-0 p-1 text-muted hover:bg-surface hover:text-ink"
            :aria-label="t('common.close')"
            @click="ui.closeResetPasswordModal()"
          >
            <X :size="18" />
          </button>
        </div>

        <AlertMessage v-if="status === 'verifying'" type="loading">
          {{ t('auth.resetPassword.verifying') }}
        </AlertMessage>
        <AlertMessage v-else-if="status === 'verified'" type="success">
          {{ message }}
        </AlertMessage>
        <AlertMessage v-else-if="status === 'error'" type="error">
          {{ message }}
        </AlertMessage>
        <ResetPasswordForm v-else />

        <p v-if="status === 'error'" class="mt-3 text-xs text-muted">
          {{ t('auth.resetPassword.redirecting') }}
        </p>
      </div>
    </div>
  </Teleport>
</template>
