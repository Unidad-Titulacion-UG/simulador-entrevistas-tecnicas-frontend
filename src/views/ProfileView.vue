<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AlertMessage from '@/components/AlertMessage.vue'
import type { AuthenticatedUser } from '@/types/api'

const { t } = useI18n()
const router = useRouter()
const auth = useAuthStore()

const errorMessage = ref('')
const isLoading = ref(true)

onMounted(async () => {
  try {
    await auth.loadUser()
  } catch {
    errorMessage.value = t('profile.error')
    auth.logout()
    await router.push('/login')
  } finally {
    isLoading.value = false
  }
})

const fields = (user: AuthenticatedUser) => [
  { label: t('profile.fields.name'), value: `${user.name} ${user.last_name}` },
  { label: t('profile.fields.username'), value: user.username },
  { label: t('profile.fields.email'), value: user.email },
  { label: t('profile.fields.role'), value: user.role },
]
</script>

<template>
  <main class="mx-auto max-w-3xl px-4 py-12">
    <h1 class="mb-6 text-3xl font-bold text-slate-900">
      {{ t('profile.title') }}
    </h1>

    <AlertMessage v-if="errorMessage">
      {{ errorMessage }}
    </AlertMessage>

    <section v-else-if="isLoading" class="text-slate-600">
      {{ t('profile.loading') }}
    </section>

    <section v-else-if="auth.user" class="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <dl class="space-y-4">
        <div v-for="field in fields(auth.user)" :key="field.label">
          <dt class="text-sm font-medium text-slate-500">
            {{ field.label }}
          </dt>
          <dd class="mt-1 text-slate-900">
            {{ field.value }}
          </dd>
        </div>
      </dl>
    </section>
  </main>
</template>
