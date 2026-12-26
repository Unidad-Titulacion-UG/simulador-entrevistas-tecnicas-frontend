<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { BadgeCheck, Mail, Shield, User } from '@lucide/vue'
import { toast } from 'vue-sonner'
import { useAuthStore } from '@/stores/auth'
import type { AuthenticatedUser } from '@/types/api'

const { t } = useI18n()
const router = useRouter()
const auth = useAuthStore()

const isLoading = ref(true)

onMounted(async () => {
  try {
    await auth.loadUser()
  } catch {
    toast.error(t('profile.error'))
    auth.logout()
    await router.push('/')
  } finally {
    isLoading.value = false
  }
})

const fields = (user: AuthenticatedUser) => [
  { icon: User, label: t('profile.fields.name'), value: `${user.name} ${user.last_name}` },
  { icon: BadgeCheck, label: t('profile.fields.username'), value: user.username },
  { icon: Mail, label: t('profile.fields.email'), value: user.email },
  { icon: Shield, label: t('profile.fields.role'), value: user.role },
]
</script>

<template>
  <main class="mx-auto max-w-4xl px-4 py-10">
    <div class="mb-6 border-b border-line pb-5">
      <p class="font-mono text-xs tracking-wide text-brand-800 uppercase">
        {{ t('profile.eyebrow') }}
      </p>
      <h1 class="mt-2 text-2xl font-semibold tracking-tight text-ink">
        {{ t('profile.title') }}
      </h1>
    </div>

    <div v-if="isLoading" class="flex items-center gap-2 text-sm text-muted">
      <span class="h-4 w-4 animate-spin border-2 border-line border-t-brand-800"></span>
      {{ t('profile.loading') }}
    </div>

    <section v-else-if="auth.user" class="border border-line bg-white">
      <dl class="divide-y divide-line">
        <div
          v-for="field in fields(auth.user)"
          :key="field.label"
          class="grid gap-2 px-5 py-4 sm:grid-cols-[180px_1fr] sm:items-center"
        >
          <dt class="flex items-center gap-2 text-sm text-muted">
            <component :is="field.icon" :size="15" class="text-brand-800" />
            {{ field.label }}
          </dt>
          <dd class="text-sm font-medium text-ink">
            {{ field.value }}
          </dd>
        </div>
      </dl>
    </section>
  </main>
</template>
