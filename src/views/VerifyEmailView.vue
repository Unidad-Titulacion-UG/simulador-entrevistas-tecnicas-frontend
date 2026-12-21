<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import AuthLayout from '@/components/AuthLayout.vue'
import AlertMessage from '@/components/AlertMessage.vue'
import { authApi } from '@/api/auth'

const { t } = useI18n()
const route = useRoute()

const status = ref<'loading' | 'success' | 'error'>('loading')
const message = ref('')

onMounted(async () => {
  const token = route.query.token

  if (typeof token !== 'string' || !token) {
    status.value = 'error'
    message.value = t('auth.verifyEmail.missingToken')
    return
  }

  try {
    await authApi.verifyEmail(token)
    status.value = 'success'
    message.value = t('auth.verifyEmail.success')
  } catch {
    status.value = 'error'
    message.value = t('auth.verifyEmail.error')
  }
})
</script>

<template>
  <AuthLayout :title="t('auth.verifyEmail.title')">
    <AlertMessage v-if="status === 'error'" type="error">
      {{ message }}
    </AlertMessage>
    <AlertMessage v-else-if="status === 'success'" type="success">
      {{ message }}
    </AlertMessage>
    <p v-else class="text-sm text-slate-600">
      {{ t('auth.verifyEmail.verifying') }}
    </p>

    <RouterLink to="/login" class="mt-4 block text-sm text-blue-700 hover:underline">
      {{ t('common.goLogin') }}
    </RouterLink>
  </AuthLayout>
</template>
