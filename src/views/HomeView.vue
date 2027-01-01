<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { ArrowRight, BarChart3, BookOpen, Clock, Code2, Database, History, Layout, Shuffle, Terminal } from '@lucide/vue'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const auth = useAuthStore()
const ui = useUiStore()

const highlights = [
  { icon: Terminal, title: 'home.highlights.items.execute.title', description: 'home.highlights.items.execute.description' },
  { icon: BookOpen, title: 'home.highlights.items.questions.title', description: 'home.highlights.items.questions.description' },
  { icon: Clock, title: 'home.highlights.items.time.title', description: 'home.highlights.items.time.description' },
  { icon: Shuffle, title: 'home.highlights.items.random.title', description: 'home.highlights.items.random.description' },
  { icon: BarChart3, title: 'home.highlights.items.scoring.title', description: 'home.highlights.items.scoring.description' },
  { icon: History, title: 'home.highlights.items.history.title', description: 'home.highlights.items.history.description' },
]
</script>

<template>
  <main class="mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">
    <div class="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch">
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
            v-else-if="auth.user?.role === 'admin'"
            to="/administracion/usuarios"
            class="inline-flex items-center gap-2 bg-brand-950 px-5 py-3 text-sm font-medium text-white hover:bg-brand-800"
          >
            {{ t('nav.users') }}
            <ArrowRight :size="16" />
          </RouterLink>
          <p class="text-sm text-muted">{{ t('home.note') }}</p>
        </div>
      </section>

      <section class="flex flex-col border border-line bg-white">
        <div class="border-b border-line px-4 py-2.5">
          <p class="font-mono text-xs tracking-wide text-brand-800 uppercase">
            {{ t('home.modules.title') }}
          </p>
        </div>
        <div class="flex flex-1 flex-col divide-y divide-line">
          <div class="flex flex-1 items-center gap-3 px-4 py-2.5">
            <div class="text-brand-800"><Layout :size="16" /></div>
            <div class="min-w-0">
              <p class="text-sm font-medium text-ink">{{ t('home.modules.frontend') }}</p>
              <p class="mt-0.5 text-xs leading-4 text-muted">{{ t('home.modules.frontendDesc') }}</p>
            </div>
          </div>
          <div class="flex flex-1 items-center gap-3 px-4 py-2.5">
            <div class="text-brand-800"><Code2 :size="16" /></div>
            <div class="min-w-0">
              <p class="text-sm font-medium text-ink">{{ t('home.modules.backend') }}</p>
              <p class="mt-0.5 text-xs leading-4 text-muted">{{ t('home.modules.backendDesc') }}</p>
            </div>
          </div>
          <div class="flex flex-1 items-center gap-3 px-4 py-2.5">
            <div class="text-brand-800"><Database :size="16" /></div>
            <div class="min-w-0">
              <p class="text-sm font-medium text-ink">{{ t('home.modules.database') }}</p>
              <p class="mt-0.5 text-xs leading-4 text-muted">{{ t('home.modules.databaseDesc') }}</p>
            </div>
          </div>
        </div>
      </section>
    </div>

    <section class="mt-8">
      <p class="font-mono text-xs tracking-wide text-brand-800 uppercase">
        {{ t('home.highlights.title') }}
      </p>
      <div class="carousel mt-4 overflow-hidden border-y border-line bg-white py-4">
        <div class="carousel-track flex w-max">
          <div v-for="group in 2" :key="group" class="flex shrink-0 gap-4 pr-4" :aria-hidden="group === 2 ? 'true' : undefined">
            <article
              v-for="item in highlights"
              :key="`${group}-${item.title}`"
              class="flex w-[320px] shrink-0 items-center gap-4 border border-line bg-surface px-5 py-4 sm:w-[380px]"
            >
              <div class="flex h-10 w-10 shrink-0 items-center justify-center border border-brand-300/40 bg-brand-950 text-white">
                <component :is="item.icon" :size="18" />
              </div>
              <div class="min-w-0">
                <h2 class="text-sm font-semibold text-ink">{{ t(item.title) }}</h2>
                <p class="mt-1 text-xs leading-5 text-muted">{{ t(item.description) }}</p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
@keyframes slide-left {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

.carousel-track {
  animation: slide-left 65s linear infinite;
}

.carousel:hover .carousel-track,
.carousel:focus-within .carousel-track {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .carousel-track {
    animation: none;
  }

  .carousel [aria-hidden='true'] {
    display: none;
  }
}
</style>
