<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Eye, EyeOff, KeyRound, LogIn, User } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { getErrorMessage } from '@/api/errors'
import { useNativeValidation } from '@/composables/useNativeValidation'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const auth = useAuthStore()
const ui = useUiStore()

const username = ref('')
const password = ref('')
const showPassword = ref(false)
const isLoading = ref(false)
const formRef = ref<HTMLFormElement | null>(null)
const { fieldErrors, clearErrors, clearFieldError } = useNativeValidation(formRef, t)

async function handleSubmit(): Promise<void> {
  if (!formRef.value?.reportValidity()) return
  isLoading.value = true

  try {
    await auth.login({ username: username.value, password: password.value })
    await auth.loadUser()
    ui.closeAuthModal()
    username.value = ''
    password.value = ''
    showPassword.value = false
    clearErrors()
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
        <User :size="15" class="text-brand-800" />
        {{ t('auth.login.username') }}
      </span>
      <input
        v-model="username"
        name="username"
        type="text"
        required
        autocomplete="username"
        class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
        @input="clearFieldError('username')"
      />
      <p v-if="fieldErrors.username" class="mt-1.5 text-xs text-red-700">{{ fieldErrors.username }}</p>
    </label>

    <label class="block">
      <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
        <KeyRound :size="15" class="text-brand-800" />
        {{ t('auth.login.password') }}
      </span>
      <div class="relative">
        <input
          v-model="password"
          name="password"
          :type="showPassword ? 'text' : 'password'"
          required
          autocomplete="current-password"
          class="w-full border border-line bg-white px-3 py-2 pr-10 text-sm outline-none focus:border-brand-500"
          @input="clearFieldError('password')"
        />
        <button
          type="button"
          class="absolute inset-y-0 right-0 flex items-center px-3 text-muted hover:text-brand-800"
          :aria-label="showPassword ? t('auth.login.hidePassword') : t('auth.login.showPassword')"
          @click="showPassword = !showPassword"
        >
          <EyeOff v-if="showPassword" :size="16" />
          <Eye v-else :size="16" />
        </button>
      </div>
      <p v-if="fieldErrors.password" class="mt-1.5 text-xs text-red-700">{{ fieldErrors.password }}</p>
    </label>

    <button
      type="submit"
      :disabled="isLoading"
      class="inline-flex w-full items-center justify-center gap-2 bg-brand-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-800 disabled:opacity-60"
    >
      <LogIn :size="16" />
      {{ isLoading ? t('common.loading') : t('auth.login.submit') }}
    </button>

    <div class="flex items-center justify-between gap-4 pt-1 text-sm">
      <button
        type="button"
        class="text-brand-800 hover:text-brand-950"
        @click="ui.openAuthModal('register')"
      >
        {{ t('auth.login.createAccount') }}
      </button>
      <button
        type="button"
        class="text-muted hover:text-ink"
        @click="ui.openAuthModal('forgot')"
      >
        {{ t('auth.login.forgotPassword') }}
      </button>
    </div>
  </form>
</template>
