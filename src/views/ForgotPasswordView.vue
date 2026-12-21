<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AuthLayout from '@/components/AuthLayout.vue'
import AlertMessage from '@/components/AlertMessage.vue'
import { authApi, getErrorMessage } from '@/api/auth'

const { t } = useI18n()

const email = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const isLoading = ref(false)

async function handleSubmit(): Promise<void> {
  errorMessage.value = ''
  successMessage.value = ''
  isLoading.value = true

  try {
    await authApi.forgotPassword(email.value)
    successMessage.value = t('auth.forgotPassword.success')
  } catch (error: unknown) {
    errorMessage.value = getErrorMessage(error, t('auth.errors.generic'))
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <AuthLayout :title="t('auth.forgotPassword.title')">
    <form class="space-y-4" @submit.prevent="handleSubmit">
      <AlertMessage v-if="errorMessage">
        {{ errorMessage }}
      </AlertMessage>
      <AlertMessage v-if="successMessage" type="success">
        {{ successMessage }}
      </AlertMessage>

      <div>
        <label for="email" class="mb-1 block text-sm font-medium text-slate-700">
          {{ t('auth.forgotPassword.email') }}
        </label>
        <input
          id="email"
          v-model="email"
          type="email"
          required
          autocomplete="email"
          class="w-full rounded-md border border-slate-300 px-3 py-2"
        />
      </div>

      <button
        type="submit"
        :disabled="isLoading"
        class="w-full rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
      >
        {{ isLoading ? t('common.loading') : t('auth.forgotPassword.submit') }}
      </button>
    </form>

    <RouterLink to="/login" class="mt-4 block text-sm text-blue-700 hover:underline">
      {{ t('common.goLogin') }}
    </RouterLink>
  </AuthLayout>
</template>
