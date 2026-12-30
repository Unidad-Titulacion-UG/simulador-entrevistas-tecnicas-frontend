<script setup lang="ts">
import { Check, CircleAlert, LoaderCircle, X } from '@lucide/vue'
import { useI18n } from 'vue-i18n'

withDefaults(
  defineProps<{
    open: boolean
    title: string
    message: string
    confirmLabel: string
    cancelLabel?: string
    loading?: boolean
  }>(),
  {
    cancelLabel: '',
    loading: false,
  },
)

const emit = defineEmits<{
  confirm: []
  cancel: []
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
      :aria-label="title"
    >
      <button
        type="button"
        class="absolute inset-0 bg-[#013972]/35"
        :aria-label="t('common.close')"
        :disabled="loading"
        @click="emit('cancel')"
      />
      <div class="relative z-10 w-full max-w-md border border-line border-t-2 border-t-brand-950 bg-white p-4 shadow-sm sm:p-6">
        <div class="mb-4 flex items-start justify-between gap-4">
          <div class="flex min-w-0 items-start gap-3">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-950 text-white">
              <CircleAlert :size="18" />
            </div>
            <div>
              <h2 class="text-lg font-semibold tracking-tight text-ink sm:text-xl">{{ title }}</h2>
              <p class="mt-2 text-sm leading-6 text-muted">{{ message }}</p>
            </div>
          </div>
          <button
            type="button"
            class="shrink-0 p-1 text-muted hover:bg-surface hover:text-ink disabled:opacity-50"
            :aria-label="t('common.close')"
            :disabled="loading"
            @click="emit('cancel')"
          >
            <X :size="18" />
          </button>
        </div>

        <div class="flex flex-col-reverse gap-3 border-t border-line pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            class="inline-flex items-center justify-center gap-2 border border-line px-4 py-2.5 text-sm text-muted hover:text-ink disabled:opacity-50"
            :disabled="loading"
            @click="emit('cancel')"
          >
            <X :size="16" />
            {{ cancelLabel || t('common.cancel') }}
          </button>
          <button
            type="button"
            class="inline-flex items-center justify-center gap-2 bg-brand-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-800 disabled:opacity-60"
            :disabled="loading"
            @click="emit('confirm')"
          >
            <LoaderCircle v-if="loading" :size="16" class="animate-spin" />
            <Check v-else :size="16" />
            {{ loading ? t('common.loading') : confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
