<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ArrowRight, Code2, Database, Layout } from '@lucide/vue'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const auth = useAuthStore()
const ui = useUiStore()
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10 sm:py-16">
    <div class="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
      <section class="max-w-2xl">
        <h1 class="text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
          {{ t('home.title') }}
        </h1>

        <p class="mt-5 max-w-xl text-base leading-7 text-muted">
          {{ t('home.subtitle') }}
        </p>

        <div class="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
          <button
            v-if="!auth.isAuthenticated"
            type="button"
            class="inline-flex items-center gap-2 bg-brand-950 px-5 py-3 text-sm font-medium text-white hover:bg-brand-800"
            @click="ui.openAuthModal('login')"
          >
            {{ t('home.cta') }}
            <ArrowRight :size="16" />
          </button>
          <RouterLink
            v-else
            to="/perfil"
            class="inline-flex items-center gap-2 bg-brand-950 px-5 py-3 text-sm font-medium text-white hover:bg-brand-800"
          >
            {{ t('profile.title') }}
            <ArrowRight :size="16" />
          </RouterLink>
          <p class="text-sm text-muted">{{ t('home.note') }}</p>
        </div>
      </section>

      <section class="border border-line bg-white">
        <div class="border-b border-line px-5 py-4">
          <p class="font-mono text-xs tracking-wide text-brand-800 uppercase">
            {{ t('home.modules.title') }}
          </p>
        </div>
        <div class="divide-y divide-line">
          <div class="flex items-start gap-4 px-5 py-4">
            <div class="mt-0.5 text-brand-800"><Layout :size="18" /></div>
            <div>
              <p class="font-medium text-ink">{{ t('home.modules.frontend') }}</p>
              <p class="mt-1 text-sm text-muted">{{ t('home.modules.frontendDesc') }}</p>
            </div>
          </div>
          <div class="flex items-start gap-4 px-5 py-4">
            <div class="mt-0.5 text-brand-800"><Code2 :size="18" /></div>
            <div>
              <p class="font-medium text-ink">{{ t('home.modules.backend') }}</p>
              <p class="mt-1 text-sm text-muted">{{ t('home.modules.backendDesc') }}</p>
            </div>
          </div>
          <div class="flex items-start gap-4 px-5 py-4">
            <div class="mt-0.5 text-brand-800"><Database :size="18" /></div>
            <div>
              <p class="font-medium text-ink">{{ t('home.modules.database') }}</p>
              <p class="mt-1 text-sm text-muted">{{ t('home.modules.databaseDesc') }}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>
