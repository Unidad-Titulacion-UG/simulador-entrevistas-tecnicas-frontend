<script setup lang="ts">
import { CircleAlert, CircleCheck, LoaderCircle } from '@lucide/vue'

withDefaults(
  defineProps<{
    type?: 'error' | 'success' | 'loading'
  }>(),
  { type: 'error' },
)
</script>

<template>
  <div
    class="flex items-start gap-3 border border-line border-l-2 bg-surface px-3 py-2.5 text-sm text-ink"
    :class="{
      'border-l-red-700': type === 'error',
      'border-l-brand-500': type === 'success',
      'border-l-brand-800': type === 'loading',
    }"
    role="status"
  >
    <CircleAlert
      v-if="type === 'error'"
      :size="16"
      class="mt-0.5 shrink-0 text-red-700"
    />
    <CircleCheck
      v-else-if="type === 'success'"
      :size="16"
      class="mt-0.5 shrink-0 text-brand-800"
    />
    <LoaderCircle
      v-else
      :size="16"
      class="mt-0.5 shrink-0 animate-spin text-brand-800"
    />
    <p class="leading-5"><slot /></p>
  </div>
</template>
