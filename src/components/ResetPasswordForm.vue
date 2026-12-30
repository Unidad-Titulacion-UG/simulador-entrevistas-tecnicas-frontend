<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Circle, CircleCheck, Eye, EyeOff, KeyRound, Save } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { authApi, getErrorMessage, getSuccessMessage } from '@/api/auth'
import { useNativeValidation } from '@/composables/useNativeValidation'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const ui = useUiStore()

const password = ref('')
const showPassword = ref(false)
const isLoading = ref(false)
const formRef = ref<HTMLFormElement | null>(null)
const { fieldErrors, clearErrors, clearFieldError } = useNativeValidation(formRef, t)

const passwordRules = computed(() => [
  { label: t('auth.register.passwordRules.minLength'), valid: password.value.length >= 8 },
  { label: t('auth.register.passwordRules.uppercase'), valid: /[A-Z]/.test(password.value) },
  { label: t('auth.register.passwordRules.lowercase'), valid: /[a-z]/.test(password.value) },
  { label: t('auth.register.passwordRules.number'), valid: /\d/.test(password.value) },
  { label: t('auth.register.passwordRules.specialChar'), valid: /[!@#$%^&*]/.test(password.value) },
])

const isPasswordValid = computed(() => passwordRules.value.every((rule) => rule.valid))
const canSubmit = computed(() => !isLoading.value && isPasswordValid.value)

async function handleSubmit(): Promise<void> {
  if (!formRef.value?.reportValidity() || !isPasswordValid.value) return

  const token = ui.resetPasswordToken
  if (!token) {
    toast.error(t('auth.resetPassword.missingToken'))
    ui.closeResetPasswordModal()
    return
  }

  isLoading.value = true

  try {
    const response = await authApi.resetPassword(token, password.value)
    toast.success(getSuccessMessage(response, t('auth.resetPassword.success')))
    password.value = ''
    showPassword.value = false
    clearErrors()
    ui.closeResetPasswordModal()
    ui.openAuthModal('login')
  } catch (error: unknown) {
    toast.error(getErrorMessage(error, t('auth.resetPassword.error')))
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <form ref="formRef" novalidate class="space-y-4" @submit.prevent="handleSubmit">
    <label class="block">
      <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
        <KeyRound :size="15" class="text-brand-800" />
        {{ t('auth.resetPassword.password') }}
      </span>
      <div class="relative">
        <input
          v-model="password"
          name="password"
          :type="showPassword ? 'text' : 'password'"
          required
          autocomplete="new-password"
          class="w-full border border-line bg-white px-3 py-2 pr-10 text-sm outline-none focus:border-brand-500"
          @input="clearFieldError('password')"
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
      <p v-if="fieldErrors.password" class="mt-1.5 text-xs text-red-700">{{ fieldErrors.password }}</p>
    </label>

    <div class="border border-line bg-surface px-3 py-2.5">
      <ul class="space-y-1.5">
        <li
          v-for="rule in passwordRules"
          :key="rule.label"
          class="flex items-center gap-2 text-xs"
          :class="rule.valid ? 'text-ink' : 'text-muted'"
        >
          <CircleCheck v-if="rule.valid" :size="14" class="shrink-0 text-brand-500" />
          <Circle v-else :size="14" class="shrink-0 text-muted" />
          <span>{{ rule.label }}</span>
        </li>
      </ul>
    </div>

    <button
      type="submit"
      :disabled="!canSubmit"
      class="inline-flex w-full items-center justify-center gap-2 bg-brand-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Save :size="16" />
      {{ isLoading ? t('common.loading') : t('auth.resetPassword.submit') }}
    </button>
  </form>
</template>
