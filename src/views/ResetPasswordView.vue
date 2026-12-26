<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { ArrowLeft, Eye, EyeOff, KeyRound, Save } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { authApi, getErrorMessage, getSuccessMessage } from '@/api/auth'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const route = useRoute()
const ui = useUiStore()

const password = ref('')
const showPassword = ref(false)
const isLoading = ref(false)

async function handleSubmit(): Promise<void> {
  isLoading.value = true

  const token = route.query.token

  if (typeof token !== 'string' || !token) {
    toast.error(t('auth.resetPassword.missingToken'))
    isLoading.value = false
    return
  }

  try {
    const response = await authApi.resetPassword(token, password.value)
    toast.success(getSuccessMessage(response, t('auth.resetPassword.success')))
    password.value = ''
    showPassword.value = false
  } catch (error: unknown) {
    toast.error(getErrorMessage(error, t('auth.resetPassword.error')))
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <main class="mx-auto flex min-h-[calc(100vh-140px)] max-w-6xl items-center justify-center px-4 py-10">
    <section class="w-full max-w-md border border-line border-t-2 border-t-brand-950 bg-white p-6">
      <div class="mb-6 flex items-center gap-3">
        <div class="flex h-10 w-10 items-center justify-center bg-brand-950 text-white">
          <KeyRound :size="18" />
        </div>
        <h1 class="text-xl font-semibold tracking-tight text-ink">
          {{ t('auth.resetPassword.title') }}
        </h1>
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <label class="block">
          <span class="mb-1.5 block text-sm font-medium text-ink">
            {{ t('auth.resetPassword.password') }}
          </span>
          <div class="relative">
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              required
              minlength="8"
              autocomplete="new-password"
              class="w-full border border-line bg-white px-3 py-2 pr-10 text-sm outline-none focus:border-brand-500"
            />
            <button
              type="button"
              class="absolute inset-y-0 right-0 flex items-center px-3 text-muted hover:text-brand-800"
              :aria-label="showPassword ? t('auth.resetPassword.hidePassword') : t('auth.resetPassword.showPassword')"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" :size="16" />
              <Eye v-else :size="16" />
            </button>
          </div>
        </label>

        <button
          type="submit"
          :disabled="isLoading"
          class="inline-flex w-full items-center justify-center gap-2 bg-brand-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-800 disabled:opacity-60"
        >
          <Save :size="16" />
          {{ isLoading ? t('common.loading') : t('auth.resetPassword.submit') }}
        </button>
      </form>

      <button
        type="button"
        class="mt-6 inline-flex items-center gap-2 text-sm text-brand-800 hover:text-brand-950"
        @click="ui.openAuthModal('login')"
      >
        <ArrowLeft :size="15" />
        {{ t('common.goLogin') }}
      </button>
    </section>
  </main>
</template>
