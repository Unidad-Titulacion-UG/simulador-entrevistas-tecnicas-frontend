<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AuthLayout from '@/components/AuthLayout.vue'
import AlertMessage from '@/components/AlertMessage.vue'
import { authApi, getErrorMessage } from '@/api/auth'

const { t } = useI18n()

const form = ref({
  name: '',
  last_name: '',
  username: '',
  email: '',
  password: '',
})
const errorMessage = ref('')
const successMessage = ref('')
const isLoading = ref(false)

async function handleSubmit(): Promise<void> {
  errorMessage.value = ''
  successMessage.value = ''
  isLoading.value = true

  try {
    await authApi.register({ ...form.value })
    successMessage.value = t('auth.register.success')
  } catch (error: unknown) {
    const message = getErrorMessage(error, t('auth.errors.generic'))

    errorMessage.value = message.includes('registrado')
      ? t('auth.errors.userAlreadyExists')
      : message
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <AuthLayout :title="t('auth.register.title')">
    <form class="space-y-4" @submit.prevent="handleSubmit">
      <AlertMessage v-if="errorMessage">
        {{ errorMessage }}
      </AlertMessage>
      <AlertMessage v-if="successMessage" type="success">
        {{ successMessage }}
      </AlertMessage>

      <div>
        <label for="name" class="mb-1 block text-sm font-medium text-slate-700">
          {{ t('auth.register.name') }}
        </label>
        <input
          id="name"
          v-model="form.name"
          type="text"
          required
          class="w-full rounded-md border border-slate-300 px-3 py-2"
        />
      </div>

      <div>
        <label for="last_name" class="mb-1 block text-sm font-medium text-slate-700">
          {{ t('auth.register.lastName') }}
        </label>
        <input
          id="last_name"
          v-model="form.last_name"
          type="text"
          required
          class="w-full rounded-md border border-slate-300 px-3 py-2"
        />
      </div>

      <div>
        <label for="username" class="mb-1 block text-sm font-medium text-slate-700">
          {{ t('auth.register.username') }}
        </label>
        <input
          id="username"
          v-model="form.username"
          type="text"
          required
          minlength="3"
          autocomplete="username"
          class="w-full rounded-md border border-slate-300 px-3 py-2"
        />
      </div>

      <div>
        <label for="email" class="mb-1 block text-sm font-medium text-slate-700">
          {{ t('auth.register.email') }}
        </label>
        <input
          id="email"
          v-model="form.email"
          type="email"
          required
          autocomplete="email"
          class="w-full rounded-md border border-slate-300 px-3 py-2"
        />
      </div>

      <div>
        <label for="password" class="mb-1 block text-sm font-medium text-slate-700">
          {{ t('auth.register.password') }}
        </label>
        <input
          id="password"
          v-model="form.password"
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
        {{ isLoading ? t('common.loading') : t('auth.register.submit') }}
      </button>
    </form>

    <RouterLink to="/login" class="mt-4 block text-sm text-blue-700 hover:underline">
      {{ t('auth.register.hasAccount') }}
    </RouterLink>
  </AuthLayout>
</template>
