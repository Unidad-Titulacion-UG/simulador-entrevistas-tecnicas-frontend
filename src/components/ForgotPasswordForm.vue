<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowLeft, Mail, Send } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { authApi, getErrorMessage, getSuccessMessage } from '@/api/auth'
import { useNativeValidation } from '@/composables/useNativeValidation'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const ui = useUiStore()

const email = ref('')
const isLoading = ref(false)
const formRef = ref<HTMLFormElement | null>(null)
const { fieldErrors, clearErrors, clearFieldError } = useNativeValidation(formRef, t)

async function handleSubmit(): Promise<void> {
  if (!formRef.value?.reportValidity()) return
  isLoading.value = true

  try {
    const response = await authApi.forgotPassword(email.value)
    toast.success(getSuccessMessage(response, t('auth.forgotPassword.success')))
    email.value = ''
    clearErrors()
    ui.closeAuthModal()
  } catch (error: unknown) {
    toast.error(getErrorMessage(error, t('auth.errors.generic')))
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <form ref="formRef" novalidate class="space-y-4" @submit.prevent="handleSubmit">
    <label class="block">
      <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
        <Mail :size="15" class="text-brand-800" />
        {{ t('auth.forgotPassword.email') }}
      </span>
      <input
        v-model="email"
        name="email"
        type="email"
        required
        autocomplete="email"
        class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
        @input="clearFieldError('email')"
      />
      <p v-if="fieldErrors.email" class="mt-1.5 text-xs text-red-700">{{ fieldErrors.email }}</p>
    </label>

    <button
      type="submit"
      :disabled="isLoading"
      class="inline-flex w-full items-center justify-center gap-2 bg-brand-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-800 disabled:opacity-60"
    >
      <Send :size="16" />
      {{ isLoading ? t('common.loading') : t('auth.forgotPassword.submit') }}
    </button>

    <button
      type="button"
      class="inline-flex items-center gap-2 pt-1 text-sm text-muted hover:text-ink"
      @click="ui.openAuthModal('login')"
    >
      <ArrowLeft :size="15" />
      {{ t('auth.forgotPassword.backToLogin') }}
    </button>
  </form>
</template>
