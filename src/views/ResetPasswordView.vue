<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import AuthLayout from '@/components/AuthLayout.vue'
import AlertMessage from '@/components/AlertMessage.vue'
import { authApi } from '@/api/auth'

const { t } = useI18n()
const route = useRoute()

const password = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const isLoading = ref(false)

async function handleSubmit(): Promise<void> {
  errorMessage.value = ''
  successMessage.value = ''
  isLoading.value = true

  const token = route.query.token

  if (typeof token !== 'string' || !token) {
    errorMessage.value = t('auth.resetPassword.missingToken')
    isLoading.value = false
    return
  }

  try {
    await authApi.resetPassword(token, password.value)
    successMessage.value = t('auth.resetPassword.success')
  } catch {
    errorMessage.value = t('auth.resetPassword.error')
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <AuthLayout :title="t('auth.resetPassword.title')">
    <form class="space-y-4" @submit.prevent="handleSubmit">
      <AlertMessage v-if="errorMessage">
        {{ errorMessage }}
      </AlertMessage>
      <AlertMessage v-if="successMessage" type="success">
        {{ successMessage }}
      </AlertMessage>

      <div>
        <label for="password" class="mb-1 block text-sm font-medium text-slate-700">
          {{ t('auth.resetPassword.password') }}
        </label>
        <input
          id="password"
          v-model="password"
          type="password"
          required
          minlength="8"
          autocomplete="new-password"
          class="w-full rounded-md border border-slate-300 px-3 py-2"
        />
      </div>

      <button
        type="submit"
        :disabled="isLoading"
        class="w-full rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
      >
        {{ isLoading ? t('common.loading') : t('auth.resetPassword.submit') }}
      </button>
    </form>

    <RouterLink to="/login" class="mt-4 block text-sm text-blue-700 hover:underline">
      {{ t('common.goLogin') }}
    </RouterLink>
  </AuthLayout>
</template>
