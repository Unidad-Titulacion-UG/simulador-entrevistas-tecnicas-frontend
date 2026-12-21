<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import AuthLayout from '@/components/AuthLayout.vue'
import AlertMessage from '@/components/AlertMessage.vue'
import { getErrorMessage } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const username = ref('')
const password = ref('')
const errorMessage = ref('')
const isLoading = ref(false)

function translateApiError(error: unknown): string {
  const message = getErrorMessage(error, '')

  if (message.includes('Credenciales incorrectas')) {
    return t('auth.errors.invalidCredentials')
  }

  if (message.includes('verificar tu correo')) {
    return t('auth.errors.emailNotVerified')
  }

  return message || t('auth.errors.generic')
}

async function handleSubmit(): Promise<void> {
  errorMessage.value = ''
  isLoading.value = true

  try {
    await auth.login({ username: username.value, password: password.value })
    await auth.loadUser()

    const redirect = route.query.redirect
    await router.push(typeof redirect === 'string' ? redirect : '/perfil')
  } catch (error: unknown) {
    errorMessage.value = translateApiError(error)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <AuthLayout :title="t('auth.login.title')">
    <form class="space-y-4" @submit.prevent="handleSubmit">
      <AlertMessage v-if="errorMessage">
        {{ errorMessage }}
      </AlertMessage>

      <div>
        <label for="username" class="mb-1 block text-sm font-medium text-slate-700">
          {{ t('auth.login.username') }}
        </label>
        <input
          id="username"
          v-model="username"
          type="text"
          required
          autocomplete="username"
          class="w-full rounded-md border border-slate-300 px-3 py-2"
        />
      </div>

      <div>
        <label for="password" class="mb-1 block text-sm font-medium text-slate-700">
          {{ t('auth.login.password') }}
        </label>
        <input
          id="password"
          v-model="password"
          type="password"
          required
          autocomplete="current-password"
          class="w-full rounded-md border border-slate-300 px-3 py-2"
        />
      </div>

      <button
        type="submit"
        :disabled="isLoading"
        class="w-full rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
      >
        {{ isLoading ? t('common.loading') : t('auth.login.submit') }}
      </button>
    </form>

    <div class="mt-4 flex justify-between text-sm">
      <RouterLink to="/registro" class="text-blue-700 hover:underline">
        {{ t('auth.login.noAccount') }}
      </RouterLink>
      <RouterLink to="/recuperar-contrasena" class="text-blue-700 hover:underline">
        {{ t('auth.login.forgotPassword') }}
      </RouterLink>
    </div>
  </AuthLayout>
</template>
