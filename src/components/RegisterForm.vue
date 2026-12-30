<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { AtSign, Circle, CircleCheck, Eye, EyeOff, KeyRound, Mail, User, UserPlus } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { authApi, getErrorMessage, getSuccessMessage } from '@/api/auth'
import { useNativeValidation } from '@/composables/useNativeValidation'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const ui = useUiStore()

const form = ref({
  name: '',
  last_name: '',
  username: '',
  email: '',
  password: '',
})
const showPassword = ref(false)
const isLoading = ref(false)
const formRef = ref<HTMLFormElement | null>(null)
const { fieldErrors, clearErrors, clearFieldError } = useNativeValidation(formRef, t)

const passwordRules = computed(() => [
  { label: t('auth.register.passwordRules.minLength'), valid: form.value.password.length >= 8 },
  { label: t('auth.register.passwordRules.uppercase'), valid: /[A-Z]/.test(form.value.password) },
  { label: t('auth.register.passwordRules.lowercase'), valid: /[a-z]/.test(form.value.password) },
  { label: t('auth.register.passwordRules.number'), valid: /\d/.test(form.value.password) },
  { label: t('auth.register.passwordRules.specialChar'), valid: /[!@#$%^&*]/.test(form.value.password) },
])

const isPasswordValid = computed(() => passwordRules.value.every((rule) => rule.valid))
const canSubmit = computed(() => !isLoading.value && isPasswordValid.value)

async function handleSubmit(): Promise<void> {
  if (!formRef.value?.reportValidity() || !isPasswordValid.value) return
  isLoading.value = true

  try {
    const response = await authApi.register({ ...form.value })
    toast.success(getSuccessMessage(response, t('auth.register.success')))
    if (response.email_sent) {
      toast.success(response.email_message)
    } else {
      toast.warning(response.email_message)
    }
    form.value = { name: '', last_name: '', username: '', email: '', password: '' }
    showPassword.value = false
    clearErrors()
    ui.openAuthModal('login')
  } catch (error: unknown) {
    toast.error(getErrorMessage(error, t('auth.errors.generic')))
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <form ref="formRef" novalidate class="space-y-3 sm:space-y-4" @submit.prevent="handleSubmit">
    <div class="grid gap-4 sm:grid-cols-2">
      <label class="block">
        <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
          <User :size="15" class="text-brand-800" />
          {{ t('auth.register.name') }}
        </span>
        <input
          v-model="form.name"
          name="name"
          type="text"
          required
          minlength="2"
          pattern=".*\S.*"
          class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
          @input="clearFieldError('name')"
        />
        <p v-if="fieldErrors.name" class="mt-1.5 text-xs text-red-700">{{ fieldErrors.name }}</p>
      </label>
      <label class="block">
        <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
          <User :size="15" class="text-brand-800" />
          {{ t('auth.register.lastName') }}
        </span>
        <input
          v-model="form.last_name"
          name="last_name"
          type="text"
          required
          minlength="2"
          pattern=".*\S.*"
          class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
          @input="clearFieldError('last_name')"
        />
        <p v-if="fieldErrors.last_name" class="mt-1.5 text-xs text-red-700">{{ fieldErrors.last_name }}</p>
      </label>
    </div>

    <label class="block">
      <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
        <AtSign :size="15" class="text-brand-800" />
        {{ t('auth.register.username') }}
      </span>
      <input
        v-model="form.username"
        name="username"
        type="text"
        required
        minlength="3"
        autocomplete="username"
        class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
        @input="clearFieldError('username')"
      />
      <p v-if="fieldErrors.username" class="mt-1.5 text-xs text-red-700">{{ fieldErrors.username }}</p>
    </label>

    <label class="block">
      <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
        <Mail :size="15" class="text-brand-800" />
        {{ t('auth.register.email') }}
      </span>
      <input
        v-model="form.email"
        name="email"
        type="email"
        required
        autocomplete="email"
        class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
        @input="clearFieldError('email')"
      />
      <p v-if="fieldErrors.email" class="mt-1.5 text-xs text-red-700">{{ fieldErrors.email }}</p>
    </label>

    <label class="block">
      <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
        <KeyRound :size="15" class="text-brand-800" />
        {{ t('auth.register.password') }}
      </span>
      <div class="relative">
        <input
          v-model="form.password"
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
          :aria-label="showPassword ? t('auth.register.hidePassword') : t('auth.register.showPassword')"
          @click="showPassword = !showPassword"
        >
          <EyeOff v-if="showPassword" :size="16" />
          <Eye v-else :size="16" />
        </button>
      </div>
      <p v-if="fieldErrors.password" class="mt-1.5 text-xs text-red-700">{{ fieldErrors.password }}</p>
    </label>

    <div class="-mt-2 border border-line bg-surface px-3 py-2.5">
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
      <UserPlus :size="16" />
      {{ isLoading ? t('common.loading') : t('auth.register.submit') }}
    </button>

    <p class="pt-1 text-sm text-muted">
      {{ t('auth.register.hasAccount') }}
      <button
        type="button"
        class="text-brand-800 hover:text-brand-950"
        @click="ui.openAuthModal('login')"
      >
        {{ t('auth.register.login') }}
      </button>
    </p>
  </form>
</template>
