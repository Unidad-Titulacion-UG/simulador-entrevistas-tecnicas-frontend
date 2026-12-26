<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check, ChevronDown, Languages } from '@lucide/vue'
import { AVAILABLE_LOCALES, setLocale, type Locale } from '@/i18n'

const { t, locale } = useI18n()
const open = ref(false)
const root = ref<HTMLElement | null>(null)

const labels: Record<Locale, string> = {
  es: 'Español',
  en: 'English',
}

function toggle(): void {
  open.value = !open.value
}

function selectLocale(value: Locale): void {
  setLocale(value)
  open.value = false
}

function handleDocumentClick(event: MouseEvent): void {
  if (root.value && !root.value.contains(event.target as Node)) {
    open.value = false
  }
}

function handleEscape(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    open.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleEscape)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleEscape)
})
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="inline-flex w-full items-center justify-center gap-2 border border-line bg-surface px-2.5 py-2 text-sm text-ink hover:border-brand-300 sm:w-auto sm:justify-start"
      :aria-label="t('nav.language')"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="toggle"
    >
      <Languages :size="15" class="hidden text-brand-800 sm:block" />
      <span class="min-w-8 text-left sm:min-w-10">{{ locale.toUpperCase() }}</span>
      <ChevronDown :size="14" class="text-muted transition-transform" :class="{ 'rotate-180': open }" />
    </button>

    <div
      v-if="open"
      class="absolute right-0 z-20 mt-1 min-w-full border border-line bg-white shadow-sm"
      role="listbox"
      :aria-label="t('nav.language')"
    >
      <button
        v-for="option in AVAILABLE_LOCALES"
        :key="option"
        type="button"
        role="option"
        :aria-selected="locale === option"
        class="flex w-full items-center justify-between gap-4 px-3 py-2 text-sm hover:bg-surface"
        :class="locale === option ? 'text-brand-950' : 'text-ink'"
        @click="selectLocale(option)"
      >
        <span>{{ labels[option] }}</span>
        <Check v-if="locale === option" :size="14" class="text-brand-800" />
      </button>
    </div>
  </div>
</template>
