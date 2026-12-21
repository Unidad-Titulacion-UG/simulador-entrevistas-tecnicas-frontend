<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-16">
    <section class="max-w-3xl">
      <h1 class="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
        {{ t('home.title') }}
      </h1>
      <p class="mt-6 text-lg text-slate-600">
        {{ t('home.subtitle') }}
      </p>
      <RouterLink
        to="/registro"
        class="mt-8 inline-block rounded-md bg-blue-700 px-5 py-3 font-medium text-white hover:bg-blue-800"
      >
        {{ t('home.start') }}
      </RouterLink>
    </section>
  </main>
</template>
