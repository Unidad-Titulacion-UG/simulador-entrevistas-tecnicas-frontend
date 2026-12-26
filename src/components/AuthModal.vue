<script setup lang="ts">
import { KeyRound, X } from '@lucide/vue'
import { useI18n } from 'vue-i18n'

defineProps<{
  title: string
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const { t } = useI18n()
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center px-4 py-4"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        class="absolute inset-0 bg-[#013972]/35"
        :aria-label="t('common.close')"
        @click="emit('close')"
      />
      <div class="relative z-10 w-full max-w-md border border-line border-t-2 border-t-brand-950 bg-white p-4 shadow-sm sm:p-6">
        <div class="mb-4 flex items-start justify-between gap-4 sm:mb-6">
          <div class="flex min-w-0 items-center gap-3">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-950 text-white">
              <KeyRound :size="18" />
            </div>
            <h2 class="text-lg font-semibold tracking-tight text-ink sm:text-xl">{{ title }}</h2>
          </div>
          <button
            type="button"
            class="shrink-0 p-1 text-muted hover:bg-surface hover:text-ink"
            :aria-label="t('common.close')"
            @click="emit('close')"
          >
            <X :size="18" />
          </button>
        </div>
        <slot />
      </div>
    </div>
  </Teleport>
</template>
