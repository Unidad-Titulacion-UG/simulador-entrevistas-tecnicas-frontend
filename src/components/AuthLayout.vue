<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<template>
  <main class="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-10">
    <section class="w-full max-w-md rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <h1 class="mb-6 text-2xl font-bold text-slate-900">
        {{ title }}
      </h1>
      <slot />
    </section>
  </main>
</template>
