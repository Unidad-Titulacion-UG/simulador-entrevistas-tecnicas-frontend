<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { MailCheck } from '@lucide/vue'
import { authApi, getErrorMessage, getSuccessMessage } from '@/api/auth'
import AlertMessage from '@/components/AlertMessage.vue'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const ui = useUiStore()

const status = ref<'verifying' | 'success' | 'error'>('verifying')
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
    message.value = t('auth.verifyEmail.missingToken')
  } else {
    try {
      const response = await authApi.verifyEmail(token)
      status.value = 'success'
      message.value = getSuccessMessage(response, t('auth.verifyEmail.success'))
    } catch (error: unknown) {
      status.value = 'error'
      message.value = getErrorMessage(error, t('auth.verifyEmail.error'))
    }
  }

  await wait(5000)
  ui.closeVerifyEmailModal()
  if (route.query.token !== undefined) {
    await router.replace({ path: '/', query: {}, hash: '' })
  }
  if (status.value === 'success' && !auth.isAuthenticated) {
    ui.openAuthModal('login')
  }
}

watch(
  () => ui.verifyEmailToken,
  (token) => {
    if (token !== null) void verify(token)
  },
  { immediate: true },
)
</script>

<template>
  <Teleport to="body">
    <div
      v-if="ui.verifyEmailToken !== null"
      class="fixed inset-0 z-50 flex items-center justify-center px-4 py-4"
      role="dialog"
      aria-modal="true"
      :aria-label="t('auth.verifyEmail.title')"
    >
      <div class="absolute inset-0 bg-[#013972]/35" />
      <div class="relative z-10 w-full max-w-md border border-line border-t-2 border-t-brand-950 bg-white p-4 shadow-sm sm:p-6">
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-950 text-white">
            <MailCheck :size="18" />
          </div>
          <h2 class="text-lg font-semibold tracking-tight text-ink sm:text-xl">
            {{ t('auth.verifyEmail.title') }}
          </h2>
        </div>

        <div class="mt-5">
          <AlertMessage v-if="status === 'verifying'" type="loading">
            {{ t('auth.verifyEmail.verifying') }}
          </AlertMessage>
          <AlertMessage v-else :type="status">
            {{ message }}
          </AlertMessage>
        </div>

        <p v-if="status !== 'verifying'" class="mt-3 text-xs text-muted">
          {{ t('auth.verifyEmail.redirecting') }}
        </p>
      </div>
    </div>
  </Teleport>
</template>
