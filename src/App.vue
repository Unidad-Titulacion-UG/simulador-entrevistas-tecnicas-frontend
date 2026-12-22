<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { AVAILABLE_LOCALES, setLocale, type Locale } from '@/i18n'

const { t, locale } = useI18n()
const auth = useAuthStore()

function changeLanguage(event: Event): void {
  setLocale((event.target as HTMLSelectElement).value as Locale)
}

function logout(): void {
  auth.logout()
}
</script>

<template>
  <div class="min-h-screen bg-white text-slate-900">
    <header class="border-b border-slate-200">
      <nav class="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <RouterLink to="/" class="text-lg font-bold text-blue-700">
          {{ t('app.name') }}
        </RouterLink>

        <div class="flex items-center gap-4">
          <label class="sr-only" for="locale-select">
            {{ t('nav.language') }}
          </label>
          <select
            id="locale-select"
            :value="locale"
            class="rounded-md border border-slate-300 px-2 py-1 text-sm"
            @change="changeLanguage"
          >
            <option v-for="option in AVAILABLE_LOCALES" :key="option" :value="option">
              {{ option.toUpperCase() }}
            </option>
          </select>

          <template v-if="auth.isAuthenticated">
            <RouterLink
              v-if="auth.user?.role === 'admin'"
              to="/administracion/usuarios"
              class="text-sm font-medium text-slate-700 hover:text-blue-700"
            >
              {{ t('nav.users') }}
            </RouterLink>
            <RouterLink to="/perfil" class="text-sm font-medium text-slate-700 hover:text-blue-700">
              {{ auth.user?.username ?? t('nav.home') }}
            </RouterLink>
            <button
              type="button"
              class="text-sm font-medium text-slate-700 hover:text-blue-700"
              @click="logout"
            >
              {{ t('nav.logout') }}
            </button>
          </template>
          <template v-else>
            <RouterLink to="/login" class="text-sm font-medium text-slate-700 hover:text-blue-700">
              {{ t('nav.login') }}
            </RouterLink>
            <RouterLink
              to="/registro"
              class="rounded-md bg-blue-700 px-3 py-2 text-sm font-medium text-white hover:bg-blue-800"
            >
              {{ t('nav.register') }}
            </RouterLink>
          </template>
        </div>
      </nav>
    </header>

    <RouterView />
  </div>
</template>
