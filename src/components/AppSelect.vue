<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Check, ChevronDown } from '@lucide/vue'

type OptionValue = string | number

interface SelectOption {
  value: OptionValue
  label: string
}

const props = withDefaults(
  defineProps<{
    modelValue: OptionValue
    options: SelectOption[]
    placeholder?: string
    disabled?: boolean
  }>(),
  {
    placeholder: '',
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: OptionValue]
}>()

const open = ref(false)
const root = ref<HTMLElement | null>(null)

const selectedLabel = computed(() => {
  const selected = props.options.find((option) => option.value === props.modelValue)
  return selected?.label ?? props.placeholder
})

function toggle(): void {
  if (props.disabled) return
  open.value = !open.value
}

function select(value: OptionValue): void {
  emit('update:modelValue', value)
  open.value = false
}

function handleDocumentClick(event: MouseEvent): void {
  if (root.value && !root.value.contains(event.target as Node)) {
    open.value = false
  }
}

function handleEscape(event: KeyboardEvent): void {
  if (event.key === 'Escape') open.value = false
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
      class="inline-flex w-full items-center justify-between gap-3 border border-line bg-white px-3 py-2 text-sm text-ink hover:border-brand-300 disabled:cursor-not-allowed disabled:opacity-60"
      :aria-expanded="open"
      aria-haspopup="listbox"
      :disabled="disabled"
      @click="toggle"
    >
      <span class="min-w-0 truncate text-left" :class="selectedLabel ? 'text-ink' : 'text-muted'">
        {{ selectedLabel }}
      </span>
      <ChevronDown :size="14" class="shrink-0 text-muted transition-transform" :class="{ 'rotate-180': open }" />
    </button>

    <div
      v-if="open"
      class="absolute left-0 z-20 mt-1 max-h-60 min-w-full overflow-auto border border-line bg-white shadow-sm"
      role="listbox"
    >
      <button
        v-for="option in options"
        :key="String(option.value)"
        type="button"
        role="option"
        :aria-selected="modelValue === option.value"
        class="flex w-full items-center justify-between gap-4 px-3 py-2 text-left text-sm hover:bg-surface"
        :class="modelValue === option.value ? 'text-brand-950' : 'text-ink'"
        @click="select(option.value)"
      >
        <span>{{ option.label }}</span>
        <Check v-if="modelValue === option.value" :size="14" class="shrink-0 text-brand-800" />
      </button>
    </div>
  </div>
</template>
