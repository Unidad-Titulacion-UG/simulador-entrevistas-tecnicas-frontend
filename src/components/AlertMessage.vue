<script setup lang="ts">
withDefaults(
  defineProps<{
    type?: 'error' | 'success'
  }>(),
  { type: 'error' },
)
</script>

<template>
  <p
    class="rounded-md px-3 py-2 text-sm"
    :class="type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'"
    role="alert"
  >
    <slot />
  </p>
</template>
