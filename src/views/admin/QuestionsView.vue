<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BookOpen,
  Copy,
  LoaderCircle,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
  XCircle,
} from '@lucide/vue'
import { toast } from 'vue-sonner'
import AppConfirmModal from '@/components/AppConfirmModal.vue'
import AppSelect from '@/components/AppSelect.vue'
import { useNativeValidation } from '@/composables/useNativeValidation'
import { getErrorMessage } from '@/api/errors'
import { questionsApi } from '@/api/questions'
import type { QuestionArea, QuestionDifficulty, QuestionListItem, QuestionPayload, QuestionStatus, QuestionType } from '@/types/api'

const { t } = useI18n()

const questions = ref<QuestionListItem[]>([])
const isLoading = ref(true)
const isSaving = ref(false)
const showForm = ref(false)
const editingId = ref<number | null>(null)
const confirmAction = ref<{ message: string; confirmLabel?: string; run: () => Promise<{ message: string }> } | null>(null)
const formRef = ref<HTMLFormElement | null>(null)
const formValidation = useNativeValidation(formRef, t)

const filters = reactive({
  search: '',
  status: '' as '' | QuestionStatus,
  area: '' as '' | QuestionArea,
  difficulty: '' as '' | QuestionDifficulty,
  question_type: '' as '' | QuestionType,
  include_deleted: false,
  order_by: 'created_at' as 'title' | 'area' | 'difficulty' | 'question_type' | 'total_score' | 'created_at' | 'updated_at',
  order_dir: 'desc' as 'asc' | 'desc',
})

const form = reactive<QuestionPayload>(emptyForm())

const typeOptions: QuestionType[] = ['true_false', 'single_choice', 'multiple_choice', 'fill_blanks', 'matching', 'ordering', 'code_prediction']
const areaOptions: QuestionArea[] = ['fundamentos_desarrollo_web', 'logica_programacion', 'bases_de_datos']
const difficultyOptions: QuestionDifficulty[] = ['junior', 'semi_senior', 'senior']
const statusOptions: QuestionStatus[] = ['draft', 'published', 'inactive']

function formatDateOnly(value: string | null) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'short' }).format(date)
}

function formatTimeOnly(value: string | null) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(undefined, { timeStyle: 'short' }).format(date)
}

function emptyConfig(type: QuestionType): Record<string, unknown> {
  switch (type) {
    case 'true_false':
      return { correct_answer: true }
    case 'single_choice':
    case 'code_prediction':
      return { options: [{ text: '', score: 0 }, { text: '', score: 0 }], correct_option: 0 }
    case 'multiple_choice':
      return { options: [{ text: '', score: 0 }, { text: '', score: 0 }], correct_options: [0] }
    case 'fill_blanks':
      return { blanks: [{ options: ['', ''], correct_option: 0 }] }
    case 'matching':
      return { pairs: [{ left: '', right: '' }, { left: '', right: '' }] }
    case 'ordering':
      return { items: ['', ''] }
  }
}

function emptyForm(): QuestionPayload {
  return {
    title: '',
    statement: '',
    area: 'logica_programacion',
    difficulty: 'junior',
    question_type: 'single_choice',
    time_limit_seconds: 60,
    total_score: 10,
    explanation: '',
    configuration: emptyConfig('single_choice'),
  }
}

const config = computed(() => form.configuration as any)

const areaFilterOptions = computed(() => [{ value: '', label: t('admin.questions.filters.all') }, ...areaOptions.map((area) => ({ value: area, label: t(`admin.questions.areas.${area}`) }))])
const difficultyFilterOptions = computed(() => [{ value: '', label: t('admin.questions.filters.all') }, ...difficultyOptions.map((d) => ({ value: d, label: t(`admin.questions.difficulties.${d}`) }))])
const typeFilterOptions = computed(() => [{ value: '', label: t('admin.questions.filters.all') }, ...typeOptions.map((type) => ({ value: type, label: t(`admin.questions.types.${type}`) }))])
const statusFilterOptions = computed(() => [{ value: '', label: t('admin.questions.filters.all') }, ...statusOptions.map((s) => ({ value: s, label: t(`admin.questions.statuses.${s}`) }))])
type SortColumn = 'title' | 'area' | 'difficulty' | 'question_type' | 'total_score' | 'created_at' | 'updated_at'

function toggleSort(column: SortColumn) {
  if (filters.order_by === column) {
    filters.order_dir = filters.order_dir === 'asc' ? 'desc' : 'asc'
    return
  }
  filters.order_by = column
  filters.order_dir = column === 'title' || column === 'area' || column === 'difficulty' || column === 'question_type' ? 'asc' : 'desc'
}

function sortIcon(column: SortColumn) {
  if (filters.order_by !== column) return ArrowUpDown
  return filters.order_dir === 'asc' ? ArrowUp : ArrowDown
}
const areaFormOptions = computed(() => areaOptions.map((area) => ({ value: area, label: t(`admin.questions.areas.${area}`) })))
const difficultyFormOptions = computed(() => difficultyOptions.map((d) => ({ value: d, label: t(`admin.questions.difficulties.${d}`) })))
const typeFormOptions = computed(() => typeOptions.map((type) => ({ value: type, label: t(`admin.questions.types.${type}`) })))
const trueFalseOptions = computed(() => [
  { value: 'true', label: t('admin.questions.true') },
  { value: 'false', label: t('admin.questions.false') },
])

function onTypeChange() {
  form.configuration = emptyConfig(form.question_type)
}

let searchTimer: ReturnType<typeof setTimeout> | null = null

async function loadQuestions() {
  isLoading.value = true
  try {
    questions.value = await questionsApi.list({
      search: filters.search || undefined,
      status: filters.status || undefined,
      area: filters.area || undefined,
      difficulty: filters.difficulty || undefined,
      question_type: filters.question_type || undefined,
      include_deleted: filters.include_deleted,
    })
  } catch (error) {
    toast.error(getErrorMessage(error, t('admin.questions.error')))
  } finally {
    isLoading.value = false
  }
}

const sortedQuestions = computed(() => {
  const dir = filters.order_dir === 'asc' ? 1 : -1
  return [...questions.value].sort((a, b) => {
    const av = a[filters.order_by]
    const bv = b[filters.order_by]
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir
    return String(av).localeCompare(String(bv)) * dir
  })
})

function openCreate() {
  Object.assign(form, emptyForm())
  editingId.value = null
  formValidation.clearErrors()
  showForm.value = true
}

async function openEdit(item: QuestionListItem) {
  try {
    const q = await questionsApi.get(item.id, filters.include_deleted)
    editingId.value = q.id
    Object.assign(form, {
      title: q.title,
      statement: q.statement,
      area: q.area,
      difficulty: q.difficulty,
      question_type: q.question_type,
      time_limit_seconds: q.time_limit_seconds,
      total_score: q.total_score,
      explanation: q.explanation,
      configuration: JSON.parse(JSON.stringify(q.configuration)),
    })
    formValidation.clearErrors()
    showForm.value = true
  } catch (error) {
    toast.error(getErrorMessage(error, t('admin.questions.error')))
  }
}

function closeForm() {
  showForm.value = false
  editingId.value = null
  formValidation.clearErrors()
}

function normalizePayload(): QuestionPayload {
  const payload = JSON.parse(JSON.stringify(form)) as QuestionPayload
  if (payload.question_type === 'single_choice' || payload.question_type === 'code_prediction') {
    const options = (payload.configuration as any).options as { text: string; score: number }[]
    const correct = Number((payload.configuration as any).correct_option)
    options.forEach((o, i) => (o.score = i === correct ? payload.total_score : 0))
  }
  if (payload.question_type === 'true_false') {
    ;(payload.configuration as any).correct_answer = String((payload.configuration as any).correct_answer) === 'true' || (payload.configuration as any).correct_answer === true
  }
  if (payload.question_type === 'multiple_choice') {
    const correct = ((payload.configuration as any).correct_options as number[]).map(Number)
    ;(payload.configuration as any).correct_options = correct
  }
  if (payload.question_type === 'fill_blanks') {
    ;(payload.configuration as any).blanks = ((payload.configuration as any).blanks as any[]).map((b) => ({
      options: b.options.map((o: string) => String(o)),
      correct_option: Number(b.correct_option),
    }))
  }
  return payload
}

async function saveQuestion() {
  formValidation.bindValidation()
  if (!formRef.value?.reportValidity()) return
  isSaving.value = true
  try {
    const payload = normalizePayload()
    const response = editingId.value
      ? await questionsApi.update(editingId.value, payload)
      : await questionsApi.create(payload)
    toast.success(response.message || t('admin.questions.saved'))
    closeForm()
    await loadQuestions()
  } catch (error) {
    toast.error(getErrorMessage(error, t('admin.questions.error')))
  } finally {
    isSaving.value = false
  }
}

function requestAction(action: () => Promise<{ message: string }>, confirmText?: string, confirmLabel?: string) {
  if (!confirmText) {
    void executeAction(action)
    return
  }
  confirmAction.value = { message: confirmText, confirmLabel, run: action }
}

async function executeAction(action: () => Promise<{ message: string }>) {
  try {
    const response = await action()
    toast.success(response.message)
    await loadQuestions()
  } catch (error) {
    toast.error(getErrorMessage(error, t('admin.questions.error')))
  }
}

function closeConfirmModal() {
  if (isSaving.value) return
  confirmAction.value = null
}

async function confirmPendingAction() {
  if (!confirmAction.value || isSaving.value) return
  const action = confirmAction.value.run
  isSaving.value = true
  try {
    const response = await action()
    toast.success(response.message)
    confirmAction.value = null
    await loadQuestions()
  } catch (error) {
    toast.error(getErrorMessage(error, t('admin.questions.error')))
  } finally {
    isSaving.value = false
  }
}

function addChoiceOption() { config.value.options.push({ text: '', score: 0 }) }
function removeChoiceOption(index: number) { if (config.value.options.length > 2) config.value.options.splice(index, 1) }
function addBlank() { config.value.blanks.push({ options: ['', ''], correct_option: 0 }) }
function removeBlank(index: number) { if (config.value.blanks.length > 1) config.value.blanks.splice(index, 1) }
function addBlankOption(blank: any) { if (blank.options.length < 5) blank.options.push('') }
function removeBlankOption(blank: any, index: number) { if (blank.options.length > 2) blank.options.splice(index, 1) }
function addPair() { config.value.pairs.push({ left: '', right: '' }) }
function removePair(index: number) { if (config.value.pairs.length > 2) config.value.pairs.splice(index, 1) }
function addOrderItem() { config.value.items.push('') }
function removeOrderItem(index: number) { if (config.value.items.length > 2) config.value.items.splice(index, 1) }

function toggleMultipleCorrect(index: number, checked: boolean) {
  const list = new Set<number>((config.value.correct_options || []).map(Number))
  if (checked) list.add(index)
  else list.delete(index)
  config.value.correct_options = Array.from(list)
}

function statusClass(status: QuestionStatus) {
  if (status === 'published') return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  if (status === 'inactive') return 'border-amber-200 bg-amber-50 text-amber-700'
  return 'border-slate-200 bg-slate-50 text-slate-700'
}

watch(
  () => [filters.status, filters.area, filters.difficulty, filters.question_type, filters.include_deleted],
  () => {
    void loadQuestions()
  },
)

watch(
  () => filters.search,
  () => {
    if (searchTimer) clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      void loadQuestions()
    }, 300)
  },
)

onMounted(loadQuestions)
</script>
<template>
  <main class="mx-auto max-w-6xl px-4 py-10">
    <div class="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
      <div>
        <h1 class="inline-flex items-center gap-3 text-2xl font-semibold tracking-tight text-ink">
          <BookOpen :size="24" class="text-brand-800" />
          {{ t('admin.questions.title') }}
        </h1>
        <p class="mt-2 text-sm text-muted">{{ t('admin.questions.description') }}</p>
      </div>
      <button type="button" class="inline-flex items-center gap-2 bg-brand-950 px-3 py-2 text-sm font-medium text-white hover:bg-brand-800" @click="openCreate">
        <Plus :size="16" />
        {{ t('admin.questions.create') }}
      </button>
    </div>

    <section class="border border-line bg-white p-4">
      <div class="grid gap-3 md:grid-cols-6">
        <label class="md:col-span-2">
          <span class="mb-1 block text-xs font-medium text-muted">{{ t('admin.questions.filters.search') }}</span>
          <div class="relative">
            <Search :size="15" class="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
            <input v-model="filters.search" class="w-full border border-line py-2 pr-3 pl-9 text-sm outline-none focus:border-brand-500" :placeholder="t('admin.questions.filters.searchPlaceholder')" />
          </div>
        </label>
        <div>
          <span class="mb-1 block text-xs font-medium text-muted">{{ t('admin.questions.fields.area') }}</span>
          <AppSelect v-model="filters.area" :options="areaFilterOptions" />
        </div>
        <div>
          <span class="mb-1 block text-xs font-medium text-muted">{{ t('admin.questions.fields.difficulty') }}</span>
          <AppSelect v-model="filters.difficulty" :options="difficultyFilterOptions" />
        </div>
        <div>
          <span class="mb-1 block text-xs font-medium text-muted">{{ t('admin.questions.fields.type') }}</span>
          <AppSelect v-model="filters.question_type" :options="typeFilterOptions" />
        </div>
        <div>
          <span class="mb-1 block text-xs font-medium text-muted">{{ t('admin.questions.fields.status') }}</span>
          <AppSelect v-model="filters.status" :options="statusFilterOptions" />
        </div>
      </div>
      <div class="mt-3">
        <label class="inline-flex items-center gap-2 text-sm text-muted">
          <input v-model="filters.include_deleted" type="checkbox" class="h-4 w-4 border-line text-brand-800" />
          {{ t('admin.questions.filters.includeDeleted') }}
        </label>
      </div>
    </section>

    <div v-if="isLoading" class="flex min-h-[320px] items-center justify-center py-16">
      <div class="flex flex-col items-center gap-3 text-sm text-muted">
        <LoaderCircle :size="28" class="animate-spin text-brand-800" />
        <span>{{ t('admin.questions.loading') }}</span>
      </div>
    </div>

    <p v-else-if="questions.length === 0" class="mt-6 text-sm text-muted">{{ t('admin.questions.empty') }}</p>

    <div v-else class="mt-6 overflow-x-auto border border-line bg-white">
      <table class="w-full min-w-[980px] text-left text-sm">
        <thead class="border-b border-line bg-surface text-muted">
          <tr>
            <th class="px-4 py-3 font-medium">
              <button type="button" class="inline-flex items-center gap-1.5 hover:text-ink" @click="toggleSort('title')">
                {{ t('admin.questions.columns.title') }}
                <component :is="sortIcon('title')" :size="14" :class="filters.order_by === 'title' ? 'text-brand-800' : 'text-muted'" />
              </button>
            </th>
            <th class="px-4 py-3 font-medium">
              <button type="button" class="inline-flex items-center gap-1.5 hover:text-ink" @click="toggleSort('area')">
                {{ t('admin.questions.columns.area') }}
                <component :is="sortIcon('area')" :size="14" :class="filters.order_by === 'area' ? 'text-brand-800' : 'text-muted'" />
              </button>
            </th>
            <th class="px-4 py-3 font-medium">
              <button type="button" class="inline-flex items-center gap-1.5 hover:text-ink" @click="toggleSort('difficulty')">
                {{ t('admin.questions.columns.difficulty') }}
                <component :is="sortIcon('difficulty')" :size="14" :class="filters.order_by === 'difficulty' ? 'text-brand-800' : 'text-muted'" />
              </button>
            </th>
            <th class="px-4 py-3 font-medium">
              <button type="button" class="inline-flex items-center gap-1.5 hover:text-ink" @click="toggleSort('question_type')">
                {{ t('admin.questions.columns.type') }}
                <component :is="sortIcon('question_type')" :size="14" :class="filters.order_by === 'question_type' ? 'text-brand-800' : 'text-muted'" />
              </button>
            </th>
            <th class="px-4 py-3 font-medium">
              <button type="button" class="inline-flex items-center gap-1.5 hover:text-ink" @click="toggleSort('total_score')">
                {{ t('admin.questions.columns.score') }}
                <component :is="sortIcon('total_score')" :size="14" :class="filters.order_by === 'total_score' ? 'text-brand-800' : 'text-muted'" />
              </button>
            </th>
            <th class="px-4 py-3 font-medium">
              <button type="button" class="inline-flex items-center gap-1.5 hover:text-ink" @click="toggleSort('created_at')">
                {{ t('admin.questions.columns.createdAt') }}
                <component :is="sortIcon('created_at')" :size="14" :class="filters.order_by === 'created_at' ? 'text-brand-800' : 'text-muted'" />
              </button>
            </th>
            <th class="px-4 py-3 font-medium">
              <button type="button" class="inline-flex items-center gap-1.5 hover:text-ink" @click="toggleSort('updated_at')">
                {{ t('admin.questions.columns.updatedAt') }}
                <component :is="sortIcon('updated_at')" :size="14" :class="filters.order_by === 'updated_at' ? 'text-brand-800' : 'text-muted'" />
              </button>
            </th>
            <th class="px-4 py-3 font-medium">{{ t('admin.questions.columns.status') }}</th>
            <th class="px-4 py-3 font-medium">{{ t('admin.questions.columns.actions') }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr v-for="q in sortedQuestions" :key="q.id" class="align-top" :class="filters.include_deleted ? 'bg-slate-50/80 text-muted' : ''">
            <td class="px-4 py-3 font-medium" :class="filters.include_deleted ? 'text-muted' : 'text-ink'">{{ q.title }}</td>
            <td class="px-4 py-3 text-muted">{{ t(`admin.questions.areas.${q.area}`) }}</td>
            <td class="px-4 py-3 text-muted">{{ t(`admin.questions.difficulties.${q.difficulty}`) }}</td>
            <td class="px-4 py-3 text-muted">{{ t(`admin.questions.types.${q.question_type}`) }}</td>
            <td class="px-4 py-3 text-muted">{{ q.total_score }}</td>
            <td class="px-4 py-3 text-muted">
              <div class="leading-tight">
                <div class="whitespace-nowrap">{{ formatDateOnly(q.created_at) }}</div>
                <div v-if="formatTimeOnly(q.created_at)" class="mt-0.5 whitespace-nowrap text-xs">{{ formatTimeOnly(q.created_at) }}</div>
              </div>
            </td>
            <td class="px-4 py-3 text-muted">
              <div class="leading-tight">
                <div class="whitespace-nowrap">{{ formatDateOnly(q.updated_at) }}</div>
                <div v-if="formatTimeOnly(q.updated_at)" class="mt-0.5 whitespace-nowrap text-xs">{{ formatTimeOnly(q.updated_at) }}</div>
              </div>
            </td>
            <td class="px-4 py-3">
              <span class="inline-flex border px-2 py-1 text-xs" :class="statusClass(q.status)">{{ t(`admin.questions.statuses.${q.status}`) }}</span>
            </td>
            <td class="px-4 py-3">
              <div class="flex flex-wrap gap-2">
                <template v-if="!filters.include_deleted">
                  <button type="button" class="inline-flex items-center justify-center border border-brand-200 bg-brand-50 p-2 text-brand-800 hover:border-brand-300 hover:bg-brand-100" :title="t('admin.questions.actions.edit')" :aria-label="t('admin.questions.actions.edit')" @click="openEdit(q)">
                    <Pencil :size="15" />
                  </button>
                  <button type="button" class="inline-flex items-center justify-center border border-sky-200 bg-sky-50 p-2 text-sky-700 hover:border-sky-300 hover:bg-sky-100" :title="t('admin.questions.actions.duplicate')" :aria-label="t('admin.questions.actions.duplicate')" @click="requestAction(() => questionsApi.duplicate(q.id))">
                    <Copy :size="15" />
                  </button>
                  <button v-if="q.status !== 'published'" type="button" class="inline-flex items-center justify-center border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100" :title="t('admin.questions.actions.publish')" :aria-label="t('admin.questions.actions.publish')" @click="requestAction(() => questionsApi.publish(q.id), t('admin.questions.confirmPublish', { title: q.title }), t('admin.questions.actions.publish'))">
                    <Upload :size="15" />
                  </button>
                  <button v-if="q.status === 'published'" type="button" class="inline-flex items-center justify-center border border-amber-200 bg-amber-50 p-2 text-amber-700 hover:border-amber-300 hover:bg-amber-100" :title="t('admin.questions.actions.deactivate')" :aria-label="t('admin.questions.actions.deactivate')" @click="requestAction(() => questionsApi.deactivate(q.id), t('admin.questions.confirmDeactivate', { title: q.title }), t('admin.questions.actions.deactivate'))">
                    <XCircle :size="15" />
                  </button>
                  <button type="button" class="inline-flex items-center justify-center border border-red-200 bg-red-50 p-2 text-red-700 hover:border-red-300 hover:bg-red-100" :title="t('admin.questions.actions.delete')" :aria-label="t('admin.questions.actions.delete')" @click="requestAction(() => questionsApi.remove(q.id), t('admin.questions.confirmDelete'), t('admin.questions.actions.delete'))">
                    <Trash2 :size="15" />
                  </button>
                </template>
                <button v-else type="button" class="inline-flex items-center justify-center border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100" :title="t('admin.questions.actions.restore')" :aria-label="t('admin.questions.actions.restore')" @click="requestAction(() => questionsApi.restore(q.id))">
                  <RotateCcw :size="15" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <Teleport to="body">
      <div
        v-if="showForm"
        class="fixed inset-0 z-50 flex items-center justify-center px-4 py-4"
        role="dialog"
        aria-modal="true"
        :aria-label="editingId ? t('admin.questions.edit') : t('admin.questions.create')"
      >
        <button type="button" class="absolute inset-0 bg-[#013972]/35" :aria-label="t('common.close')" @click="closeForm" />
        <div class="relative z-10 flex max-h-full w-full max-w-4xl flex-col border border-line border-t-2 border-t-brand-950 bg-white shadow-sm">
          <div class="flex items-start justify-between gap-4 border-b border-line p-4 sm:p-6">
            <div class="flex min-w-0 items-start gap-3">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-950 text-white">
                <BookOpen :size="18" />
              </div>
              <div>
                <h2 class="text-lg font-semibold tracking-tight text-ink sm:text-xl">
                  {{ editingId ? t('admin.questions.edit') : t('admin.questions.create') }}
                </h2>
                <p class="mt-1 text-sm text-muted">{{ t('admin.questions.formDescription') }}</p>
              </div>
            </div>
            <button type="button" class="shrink-0 p-1 text-muted hover:bg-surface hover:text-ink" :aria-label="t('common.close')" @click="closeForm">
              <X :size="18" />
            </button>
          </div>

          <form ref="formRef" novalidate class="overflow-y-auto p-4 sm:p-6" @submit.prevent="saveQuestion">
            <div class="space-y-4">
            <div class="grid gap-4 md:grid-cols-2">
              <label class="md:col-span-2">
                <span class="mb-1 block text-sm font-medium text-ink">{{ t('admin.questions.fields.title') }}</span>
                <input v-model="form.title" name="title" required class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500" @input="formValidation.clearFieldError('title')" />
                <p v-if="formValidation.fieldErrors.value.title" class="mt-1.5 text-xs text-red-700">{{ formValidation.fieldErrors.value.title }}</p>
              </label>
              <label class="md:col-span-2">
                <span class="mb-1 block text-sm font-medium text-ink">{{ t('admin.questions.fields.statement') }}</span>
                <textarea v-model="form.statement" name="statement" required rows="3" class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500" @input="formValidation.clearFieldError('statement')"></textarea>
                <p v-if="formValidation.fieldErrors.value.statement" class="mt-1.5 text-xs text-red-700">{{ formValidation.fieldErrors.value.statement }}</p>
              </label>
              <div>
                <span class="mb-1 block text-sm font-medium text-ink">{{ t('admin.questions.fields.area') }}</span>
                <AppSelect v-model="form.area" :options="areaFormOptions" />
              </div>
              <div>
                <span class="mb-1 block text-sm font-medium text-ink">{{ t('admin.questions.fields.difficulty') }}</span>
                <AppSelect v-model="form.difficulty" :options="difficultyFormOptions" />
              </div>
              <div>
                <span class="mb-1 block text-sm font-medium text-ink">{{ t('admin.questions.fields.type') }}</span>
                <AppSelect :model-value="form.question_type" :options="typeFormOptions" @update:model-value="(v) => { form.question_type = v as any; onTypeChange() }" />
              </div>
              <div class="grid grid-cols-2 gap-4">
                <label>
                  <span class="mb-1 block text-sm font-medium text-ink">{{ t('admin.questions.fields.timeLimit') }}</span>
                  <input v-model.number="form.time_limit_seconds" name="time_limit_seconds" type="number" min="1" required class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500" @input="formValidation.clearFieldError('time_limit_seconds')" />
                  <p v-if="formValidation.fieldErrors.value.time_limit_seconds" class="mt-1.5 text-xs text-red-700">{{ formValidation.fieldErrors.value.time_limit_seconds }}</p>
                </label>
                <label>
                  <span class="mb-1 block text-sm font-medium text-ink">{{ t('admin.questions.fields.totalScore') }}</span>
                  <input v-model.number="form.total_score" name="total_score" type="number" min="0" required class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500" @input="formValidation.clearFieldError('total_score')" />
                  <p v-if="formValidation.fieldErrors.value.total_score" class="mt-1.5 text-xs text-red-700">{{ formValidation.fieldErrors.value.total_score }}</p>
                </label>
              </div>
              <label class="md:col-span-2">
                <span class="mb-1 block text-sm font-medium text-ink">{{ t('admin.questions.fields.explanation') }}</span>
                <textarea v-model="form.explanation" name="explanation" required rows="3" class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500" @input="formValidation.clearFieldError('explanation')"></textarea>
                <p v-if="formValidation.fieldErrors.value.explanation" class="mt-1.5 text-xs text-red-700">{{ formValidation.fieldErrors.value.explanation }}</p>
              </label>
            </div>

            <div class="border border-line bg-surface p-4">
              <h3 class="text-sm font-semibold text-ink">{{ t('admin.questions.configuration') }}</h3>
              <p class="mt-1 text-xs text-muted">{{ t('admin.questions.configurationHint') }}</p>

              <div v-if="form.question_type === 'true_false'" class="mt-4">
                <span class="block text-sm font-medium text-ink">{{ t('admin.questions.fields.correctAnswer') }}</span>
                <div class="mt-1 md:w-64">
                  <AppSelect :model-value="String(config.correct_answer)" :options="trueFalseOptions" @update:model-value="(v) => (config.correct_answer = v === 'true')" />
                </div>
              </div>

              <div v-if="form.question_type === 'single_choice' || form.question_type === 'code_prediction'" class="mt-4 space-y-3">
                <div v-for="(option, index) in config.options" :key="Number(index)" class="grid gap-3 border border-line bg-white p-3 md:grid-cols-[auto_1fr_auto] md:items-center">
                  <label class="inline-flex items-center gap-2 text-sm text-ink">
                    <input v-model="config.correct_option" type="radio" :value="Number(index)" class="h-4 w-4 border-line text-brand-800" />
                    {{ t('admin.questions.correct') }}
                  </label>
                  <input v-model="option.text" class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500" :placeholder="t('admin.questions.optionText')" />
                  <button type="button" class="text-sm text-muted hover:text-red-700" @click="removeChoiceOption(Number(index))">{{ t('admin.questions.remove') }}</button>
                </div>
                <button v-if="config.options.length < 5" type="button" class="text-sm text-brand-800 hover:underline" @click="addChoiceOption">+ {{ t('admin.questions.addOption') }}</button>
                <p class="text-xs text-muted">{{ t('admin.questions.singleChoiceHint') }}</p>
              </div>

              <div v-if="form.question_type === 'multiple_choice'" class="mt-4 space-y-3">
                <div v-for="(option, index) in config.options" :key="Number(index)" class="grid gap-3 border border-line bg-white p-3 md:grid-cols-[auto_1fr_140px_auto] md:items-center">
                  <label class="inline-flex items-center gap-2 text-sm text-ink">
                    <input type="checkbox" class="h-4 w-4 border-line text-brand-800" :checked="(config.correct_options || []).includes(Number(index))" @change="toggleMultipleCorrect(Number(index), ($event.target as HTMLInputElement).checked)" />
                    {{ t('admin.questions.correct') }}
                  </label>
                  <input v-model="option.text" class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500" :placeholder="t('admin.questions.optionText')" />
                  <input v-model.number="option.score" type="number" min="0" class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500" :placeholder="t('admin.questions.fields.score')" />
                  <button type="button" class="text-sm text-muted hover:text-red-700" @click="removeChoiceOption(Number(index))">{{ t('admin.questions.remove') }}</button>
                </div>
                <button v-if="config.options.length < 5" type="button" class="text-sm text-brand-800 hover:underline" @click="addChoiceOption">+ {{ t('admin.questions.addOption') }}</button>
                <p class="text-xs text-muted">{{ t('admin.questions.multipleChoiceHint') }}</p>
              </div>

              <div v-if="form.question_type === 'fill_blanks'" class="mt-4 space-y-4">
                <div v-for="(blank, bIndex) in config.blanks" :key="Number(bIndex)" class="border border-line bg-white p-3">
                  <div class="mb-3 flex items-center justify-between gap-2">
                    <p class="text-sm font-medium text-ink">{{ t('admin.questions.blank') }} {{ Number(bIndex) + 1 }}</p>
                    <button type="button" class="text-sm text-muted hover:text-red-700" @click="removeBlank(Number(bIndex))">{{ t('admin.questions.remove') }}</button>
                  </div>
                  <div class="space-y-2">
                    <div v-for="(_opt, oIndex) in blank.options" :key="Number(oIndex)" class="grid gap-2 md:grid-cols-[auto_1fr_auto] md:items-center">
                      <label class="inline-flex items-center gap-2 text-sm text-ink"><input v-model="blank.correct_option" type="radio" :value="Number(oIndex)" class="h-4 w-4 border-line text-brand-800" />{{ t('admin.questions.correct') }}</label>
                      <input v-model="blank.options[Number(oIndex)]" class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500" :placeholder="t('admin.questions.optionText')" />
                      <button type="button" class="text-sm text-muted hover:text-red-700" @click="removeBlankOption(blank, Number(oIndex))">{{ t('admin.questions.remove') }}</button>
                    </div>
                    <button v-if="blank.options.length < 5" type="button" class="text-sm text-brand-800 hover:underline" @click="addBlankOption(blank)">+ {{ t('admin.questions.addOption') }}</button>
                  </div>
                </div>
                <button type="button" class="text-sm text-brand-800 hover:underline" @click="addBlank">+ {{ t('admin.questions.addBlank') }}</button>
              </div>

              <div v-if="form.question_type === 'matching'" class="mt-4 space-y-3">
                <div v-for="(pair, index) in config.pairs" :key="Number(index)" class="grid gap-3 border border-line bg-white p-3 md:grid-cols-[1fr_1fr_auto] md:items-center">
                  <input v-model="pair.left" class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500" :placeholder="t('admin.questions.leftColumn')" />
                  <input v-model="pair.right" class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500" :placeholder="t('admin.questions.rightColumn')" />
                  <button type="button" class="text-sm text-muted hover:text-red-700" @click="removePair(Number(index))">{{ t('admin.questions.remove') }}</button>
                </div>
                <button type="button" class="text-sm text-brand-800 hover:underline" @click="addPair">+ {{ t('admin.questions.addPair') }}</button>
              </div>

              <div v-if="form.question_type === 'ordering'" class="mt-4 space-y-3">
                <div v-for="(_item, index) in config.items" :key="Number(index)" class="grid gap-3 border border-line bg-white p-3 md:grid-cols-[auto_1fr_auto] md:items-center">
                  <span class="text-xs font-mono text-muted">{{ Number(index) + 1 }}</span>
                  <input v-model="config.items[Number(index)]" class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500" :placeholder="t('admin.questions.orderItem')" />
                  <button type="button" class="text-sm text-muted hover:text-red-700" @click="removeOrderItem(Number(index))">{{ t('admin.questions.remove') }}</button>
                </div>
                <button type="button" class="text-sm text-brand-800 hover:underline" @click="addOrderItem">+ {{ t('admin.questions.addItem') }}</button>
                <p class="text-xs text-muted">{{ t('admin.questions.orderingHint') }}</p>
              </div>
            </div>

              <div class="flex items-center justify-end gap-3 border-t border-line pt-4">
                <button type="button" class="inline-flex items-center gap-2 border border-line px-3 py-2 text-sm text-ink hover:border-brand-300" @click="closeForm">
                  <X :size="16" />
                  {{ t('admin.questions.cancel') }}
                </button>
                <button type="submit" :disabled="isSaving" class="inline-flex items-center gap-2 bg-brand-950 px-3 py-2 text-sm font-medium text-white hover:bg-brand-800 disabled:opacity-60">
                  <Save :size="16" />
                  {{ isSaving ? t('admin.questions.saving') : t('admin.questions.save') }}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <AppConfirmModal
      :open="confirmAction !== null"
      :title="t('admin.questions.confirmActionTitle')"
      :message="confirmAction?.message ?? ''"
      :confirm-label="confirmAction?.confirmLabel ?? t('common.confirm')"
      :loading="isSaving"
      @cancel="closeConfirmModal"
      @confirm="confirmPendingAction"
    />
  </main>
</template>
