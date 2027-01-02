<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  AtSign,
  Circle,
  CircleCheck,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Mail,
  Pencil,
  RotateCcw,
  Save,
  Search,
  Trash2,
  User,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  X,
} from '@lucide/vue'
import { toast } from 'vue-sonner'
import { getErrorMessage, getSuccessMessage } from '@/api/errors'
import { usersApi } from '@/api/users'
import AppConfirmModal from '@/components/AppConfirmModal.vue'
import AppSelect from '@/components/AppSelect.vue'
import { useNativeValidation } from '@/composables/useNativeValidation'
import { useAuthStore } from '@/stores/auth'
import type { ManagedUser, RegisterRequest, UserUpdateRequest } from '@/types/api'

const { t } = useI18n()
const auth = useAuthStore()

const users = ref<ManagedUser[]>([])
const isLoading = ref(true)
const isSaving = ref(false)
const editingUser = ref<ManagedUser | null>(null)
const showCreateModal = ref(false)
const showPassword = ref(false)
const confirmAction = ref<{ message: string; confirmLabel: string; run: () => Promise<void> } | null>(null)

const createFormRef = ref<HTMLFormElement | null>(null)
const editFormRef = ref<HTMLFormElement | null>(null)
const createValidation = useNativeValidation(createFormRef, t)
const editValidation = useNativeValidation(editFormRef, t)

const editForm = reactive<UserUpdateRequest>({})
const createForm = reactive<RegisterRequest>({
  name: '',
  last_name: '',
  username: '',
  email: '',
  password: '',
})

const filters = reactive({
  search: '',
  role: '' as '' | 'admin' | 'student',
  status: '' as '' | 'active' | 'inactive',
  include_deleted: false,
})

type SortKey = 'name' | 'username' | 'email' | 'role' | 'created_at' | 'updated_at'

const sort = reactive({
  key: 'name' as SortKey,
  dir: 'asc' as 'asc' | 'desc',
})

function toggleSort(key: SortKey) {
  if (sort.key === key) {
    sort.dir = sort.dir === 'asc' ? 'desc' : 'asc'
    return
  }
  sort.key = key
  sort.dir = key === 'created_at' || key === 'updated_at' ? 'desc' : 'asc'
}

function sortIcon(key: SortKey) {
  if (sort.key !== key) return ArrowUpDown
  return sort.dir === 'asc' ? ArrowUp : ArrowDown
}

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

const roleFilterOptions = computed(() => [
  { value: '', label: t('admin.users.allRoles') },
  { value: 'admin', label: t('admin.users.roles.admin') },
  { value: 'student', label: t('admin.users.roles.student') },
])

const statusFilterOptions = computed(() => [
  { value: '', label: t('admin.users.allStatuses') },
  { value: 'active', label: t('admin.users.active') },
  { value: 'inactive', label: t('admin.users.inactive') },
])

const roleOptions = computed(() => [
  { value: 'student', label: t('admin.users.roles.student') },
  { value: 'admin', label: t('admin.users.roles.admin') },
])

const passwordRules = computed(() => [
  { label: t('auth.register.passwordRules.minLength'), valid: createForm.password.length >= 8 },
  { label: t('auth.register.passwordRules.uppercase'), valid: /[A-Z]/.test(createForm.password) },
  { label: t('auth.register.passwordRules.lowercase'), valid: /[a-z]/.test(createForm.password) },
  { label: t('auth.register.passwordRules.number'), valid: /\d/.test(createForm.password) },
  { label: t('auth.register.passwordRules.specialChar'), valid: /[!@#$%^&*]/.test(createForm.password) },
])

const isPasswordValid = computed(() => passwordRules.value.every((rule) => rule.valid))
const canCreate = computed(() => !isSaving.value && isPasswordValid.value)

const filteredUsers = computed(() => {
  const search = filters.search.trim().toLowerCase()

  const items = users.value.filter((user) => {
    const matchesSearch =
      !search ||
      [user.name, user.last_name, user.username, user.email]
        .join(' ')
        .toLowerCase()
        .includes(search)
    const matchesRole = !filters.role || user.role === filters.role
    const matchesStatus = !filters.status || (filters.status === 'active' ? user.is_active : !user.is_active)
    return matchesSearch && matchesRole && matchesStatus
  })

  const dir = sort.dir === 'asc' ? 1 : -1
  return [...items].sort((a, b) => {
    if (sort.key === 'created_at' || sort.key === 'updated_at') {
      const av = a[sort.key] ? new Date(a[sort.key] as string).getTime() : 0
      const bv = b[sort.key] ? new Date(b[sort.key] as string).getTime() : 0
      return (av - bv) * dir
    }
    const av = sort.key === 'name' ? `${a.name} ${a.last_name}`.toLowerCase() : String(a[sort.key]).toLowerCase()
    const bv = sort.key === 'name' ? `${b.name} ${b.last_name}`.toLowerCase() : String(b[sort.key]).toLowerCase()
    return av.localeCompare(bv) * dir
  })
})

async function loadUsers(): Promise<void> {
  isLoading.value = true

  try {
    users.value = await usersApi.list(filters.include_deleted)
  } catch (error: unknown) {
    toast.error(getErrorMessage(error, t('admin.users.error')))
  } finally {
    isLoading.value = false
  }
}

function startEdit(user: ManagedUser): void {
  editingUser.value = user
  editForm.name = user.name
  editForm.last_name = user.last_name
  editForm.username = user.username
  editForm.role = user.role === 'admin' ? 'admin' : 'student'
  editValidation.clearErrors()
}

function closeEdit(): void {
  editingUser.value = null
  editValidation.clearErrors()
}

function openCreate(): void {
  createForm.name = ''
  createForm.last_name = ''
  createForm.username = ''
  createForm.email = ''
  createForm.password = ''
  showPassword.value = false
  createValidation.clearErrors()
  showCreateModal.value = true
}

function closeCreate(): void {
  showCreateModal.value = false
  showPassword.value = false
  createValidation.clearErrors()
}

async function saveUser(): Promise<void> {
  if (!editingUser.value) return
  if (auth.user?.id === editingUser.value.id && editForm.role && editForm.role !== editingUser.value.role) {
    toast.error(t('admin.users.cannotChangeOwnRole'))
    return
  }
  editValidation.bindValidation()
  if (!editFormRef.value?.reportValidity()) return

  isSaving.value = true

  try {
    const updatedUser = await usersApi.update(editingUser.value.id, editForm)
    users.value = users.value.map((item) => (item.id === updatedUser.id ? updatedUser : item))
    closeEdit()
    toast.success(t('admin.users.updated'))
  } catch (error: unknown) {
    toast.error(getErrorMessage(error, t('admin.users.error')))
  } finally {
    isSaving.value = false
  }
}

async function createUser(): Promise<void> {
  createValidation.bindValidation()
  if (!createFormRef.value?.reportValidity() || !isPasswordValid.value) return

  isSaving.value = true

  try {
    const response = await usersApi.create({ ...createForm })
    if (!filters.include_deleted) {
      users.value = [...users.value, response.user as ManagedUser].sort((a, b) => a.id - b.id)
    }
    closeCreate()
    toast.success(getSuccessMessage(response, t('admin.users.created')))
  } catch (error: unknown) {
    toast.error(getErrorMessage(error, t('auth.errors.generic')))
  } finally {
    isSaving.value = false
  }
}

function requestAction(message: string, confirmLabel: string, run: () => Promise<void>): void {
  confirmAction.value = { message, confirmLabel, run }
}

function requestToggleUserStatus(user: ManagedUser): void {
  if (user.is_active && auth.user?.id === user.id) {
    toast.error(t('admin.users.cannotDisableSelf'))
    return
  }
  const nextActive = !user.is_active
  requestAction(
    nextActive
      ? t('admin.users.confirmEnable', { username: user.username })
      : t('admin.users.confirmDisable', { username: user.username }),
    nextActive ? t('admin.users.enable') : t('admin.users.disable'),
    async () => {
      const updatedUser = await usersApi.updateStatus(user.id, nextActive)
      users.value = users.value.map((item) => (item.id === updatedUser.id ? updatedUser : item))
      toast.success(nextActive ? t('admin.users.enabled') : t('admin.users.disabled'))
    },
  )
}

function requestDeleteUser(user: ManagedUser): void {
  if (auth.user?.id === user.id) {
    toast.error(t('admin.users.cannotDeleteSelf'))
    return
  }
  requestAction(
    t('admin.users.confirmDelete', { username: user.username }),
    t('admin.users.delete'),
    async () => {
      const response = await usersApi.remove(user.id)
      users.value = users.value.filter((item) => item.id !== user.id)
      toast.success(response.message || t('admin.users.deleted'))
    },
  )
}

function requestRestoreUser(user: ManagedUser): void {
  requestAction(
    t('admin.users.confirmRestore', { username: user.username }),
    t('admin.users.restore'),
    async () => {
      const response = await usersApi.restore(user.id)
      users.value = users.value.filter((item) => item.id !== user.id)
      toast.success(response.message || t('admin.users.restored'))
    },
  )
}

function closeConfirmModal(): void {
  if (isSaving.value) return
  confirmAction.value = null
}

async function confirmPendingAction(): Promise<void> {
  if (!confirmAction.value || isSaving.value) return
  isSaving.value = true
  try {
    const action = confirmAction.value.run
    await action()
    confirmAction.value = null
  } catch (error: unknown) {
    toast.error(getErrorMessage(error, t('admin.users.error')))
  } finally {
    isSaving.value = false
  }
}

watch(() => filters.include_deleted, () => {
  void loadUsers()
})

onMounted(loadUsers)
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10">
    <div class="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
      <div>
        <h1 class="inline-flex items-center gap-3 text-2xl font-semibold tracking-tight text-ink">
          <Users :size="24" class="text-brand-800" />
          {{ t('admin.users.title') }}
        </h1>
        <p class="mt-2 text-sm text-muted">
          {{ t('admin.users.description') }}
        </p>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 bg-brand-950 px-3 py-2 text-sm font-medium text-white hover:bg-brand-800"
        @click="openCreate"
      >
        <UserPlus :size="16" />
        {{ t('admin.users.newUser') }}
      </button>
    </div>

    <section class="border border-line bg-white p-4">
      <div class="grid gap-3 md:grid-cols-3">
        <label class="md:col-span-1">
          <span class="mb-1 block text-xs font-medium text-muted">{{ t('admin.users.search') }}</span>
          <div class="relative">
            <Search :size="15" class="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
            <input
              v-model="filters.search"
              class="w-full border border-line py-2 pr-3 pl-9 text-sm outline-none focus:border-brand-500"
              :placeholder="t('admin.users.searchPlaceholder')"
            />
          </div>
        </label>
        <div>
          <span class="mb-1 block text-xs font-medium text-muted">{{ t('admin.users.roleFilter') }}</span>
          <AppSelect v-model="filters.role" :options="roleFilterOptions" />
        </div>
        <div>
          <span class="mb-1 block text-xs font-medium text-muted">{{ t('admin.users.statusFilter') }}</span>
          <AppSelect v-model="filters.status" :options="statusFilterOptions" />
        </div>
      </div>
      <div class="mt-3">
        <label class="inline-flex items-center gap-2 text-sm text-muted">
          <input v-model="filters.include_deleted" type="checkbox" class="h-4 w-4 border-line text-brand-800" />
          {{ t('admin.users.includeDeleted') }}
        </label>
      </div>
    </section>

    <div v-if="isLoading" class="flex min-h-[320px] items-center justify-center py-16">
      <div class="flex flex-col items-center gap-3 text-sm text-muted">
        <LoaderCircle :size="28" class="animate-spin text-brand-800" />
        <span>{{ t('admin.users.loading') }}</span>
      </div>
    </div>

    <p v-else-if="filteredUsers.length === 0" class="mt-6 text-sm text-muted">
      {{ t('admin.users.empty') }}
    </p>

    <div v-else class="mt-6 overflow-x-auto border border-line bg-white">
      <table class="w-full min-w-[860px] text-left text-sm">
        <thead class="border-b border-line bg-surface text-muted">
          <tr>
            <th class="px-4 py-3 font-medium">
              <button type="button" class="inline-flex items-center gap-1.5 hover:text-ink" @click="toggleSort('name')">
                {{ t('admin.users.columns.name') }}
                <component :is="sortIcon('name')" :size="14" :class="sort.key === 'name' ? 'text-brand-800' : 'text-muted'" />
              </button>
            </th>
            <th class="px-4 py-3 font-medium">
              <button type="button" class="inline-flex items-center gap-1.5 hover:text-ink" @click="toggleSort('username')">
                {{ t('admin.users.columns.username') }}
                <component :is="sortIcon('username')" :size="14" :class="sort.key === 'username' ? 'text-brand-800' : 'text-muted'" />
              </button>
            </th>
            <th class="px-4 py-3 font-medium">
              <button type="button" class="inline-flex items-center gap-1.5 hover:text-ink" @click="toggleSort('email')">
                {{ t('admin.users.columns.email') }}
                <component :is="sortIcon('email')" :size="14" :class="sort.key === 'email' ? 'text-brand-800' : 'text-muted'" />
              </button>
            </th>
            <th class="px-4 py-3 font-medium">
              <button type="button" class="inline-flex items-center gap-1.5 hover:text-ink" @click="toggleSort('role')">
                {{ t('admin.users.columns.role') }}
                <component :is="sortIcon('role')" :size="14" :class="sort.key === 'role' ? 'text-brand-800' : 'text-muted'" />
              </button>
            </th>
            <th class="px-4 py-3 font-medium">
              <button type="button" class="inline-flex items-center gap-1.5 hover:text-ink" @click="toggleSort('created_at')">
                {{ t('admin.users.columns.createdAt') }}
                <component :is="sortIcon('created_at')" :size="14" :class="sort.key === 'created_at' ? 'text-brand-800' : 'text-muted'" />
              </button>
            </th>
            <th class="px-4 py-3 font-medium">
              <button type="button" class="inline-flex items-center gap-1.5 hover:text-ink" @click="toggleSort('updated_at')">
                {{ t('admin.users.columns.updatedAt') }}
                <component :is="sortIcon('updated_at')" :size="14" :class="sort.key === 'updated_at' ? 'text-brand-800' : 'text-muted'" />
              </button>
            </th>
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.status') }}</th>
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.actions') }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr
            v-for="user in filteredUsers"
            :key="user.id"
            class="align-top"
            :class="user.deleted_at || !user.is_active ? 'bg-slate-50/80 text-muted' : ''"
          >
            <td class="px-4 py-3 font-medium" :class="user.deleted_at || !user.is_active ? 'text-muted' : 'text-ink'">
              {{ user.name }} {{ user.last_name }}
            </td>
            <td class="px-4 py-3 text-muted">{{ user.username }}</td>
            <td class="px-4 py-3 text-muted">{{ user.email }}</td>
            <td class="px-4 py-3 text-muted">
              {{ t(`admin.users.roles.${user.role === 'admin' ? 'admin' : 'student'}`) }}
            </td>
            <td class="px-4 py-3 text-muted">
              <div class="leading-tight">
                <div class="whitespace-nowrap">{{ formatDateOnly(user.created_at) }}</div>
                <div v-if="formatTimeOnly(user.created_at)" class="mt-0.5 whitespace-nowrap text-xs">{{ formatTimeOnly(user.created_at) }}</div>
              </div>
            </td>
            <td class="px-4 py-3 text-muted">
              <div class="leading-tight">
                <div class="whitespace-nowrap">{{ formatDateOnly(user.updated_at) }}</div>
                <div v-if="formatTimeOnly(user.updated_at)" class="mt-0.5 whitespace-nowrap text-xs">{{ formatTimeOnly(user.updated_at) }}</div>
              </div>
            </td>
            <td class="px-4 py-3">
              <div class="flex flex-wrap gap-2">
                <span
                  class="inline-flex border px-2 py-1 text-xs"
                  :class="
                    user.is_email_verified
                      ? 'border-brand-300/50 bg-brand-300/10 text-brand-800'
                      : 'border-amber-200 bg-amber-50 text-amber-700'
                  "
                >
                  {{ user.is_email_verified ? t('admin.users.verified') : t('admin.users.pending') }}
                </span>
                <span
                  v-if="!filters.include_deleted"
                  class="inline-flex border px-2 py-1 text-xs"
                  :class="user.is_active ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-50 text-slate-700'"
                >
                  {{ user.is_active ? t('admin.users.active') : t('admin.users.inactive') }}
                </span>
              </div>
            </td>
            <td class="px-4 py-3">
              <div class="flex flex-wrap gap-2">
                <template v-if="!filters.include_deleted">
                  <button
                    type="button"
                    class="inline-flex items-center justify-center border border-brand-200 bg-brand-50 p-2 text-brand-800 hover:border-brand-300 hover:bg-brand-100"
                    :title="t('admin.users.edit')"
                    :aria-label="t('admin.users.edit')"
                    @click="startEdit(user)"
                  >
                    <Pencil :size="15" />
                  </button>
                  <button
                    type="button"
                    class="inline-flex items-center justify-center border p-2"
                    :class="
                      user.is_active
                        ? 'border-amber-200 bg-amber-50 text-amber-700 hover:border-amber-300 hover:bg-amber-100'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100'
                    "
                    :title="user.is_active ? t('admin.users.disable') : t('admin.users.enable')"
                    :aria-label="user.is_active ? t('admin.users.disable') : t('admin.users.enable')"
                    @click="requestToggleUserStatus(user)"
                  >
                    <UserX v-if="user.is_active" :size="15" />
                    <UserCheck v-else :size="15" />
                  </button>
                  <button
                    type="button"
                    class="inline-flex items-center justify-center border border-red-200 bg-red-50 p-2 text-red-700 hover:border-red-300 hover:bg-red-100"
                    :title="t('admin.users.delete')"
                    :aria-label="t('admin.users.delete')"
                    @click="requestDeleteUser(user)"
                  >
                    <Trash2 :size="15" />
                  </button>
                </template>
                <button
                  v-else
                  type="button"
                  class="inline-flex items-center justify-center border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100"
                  :title="t('admin.users.restore')"
                  :aria-label="t('admin.users.restore')"
                  @click="requestRestoreUser(user)"
                >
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
        v-if="editingUser"
        class="fixed inset-0 z-50 flex items-center justify-center px-4 py-4"
        role="dialog"
        aria-modal="true"
        :aria-label="t('admin.users.editTitle')"
      >
        <button type="button" class="absolute inset-0 bg-[#013972]/35" :aria-label="t('common.close')" @click="closeEdit" />
        <div class="relative z-10 w-full max-w-md border border-line border-t-2 border-t-brand-950 bg-white p-4 shadow-sm sm:p-6">
          <div class="mb-4 flex items-start justify-between gap-4 sm:mb-6">
            <div class="flex min-w-0 items-center gap-3">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-950 text-white">
                <User :size="18" />
              </div>
              <h2 class="text-lg font-semibold tracking-tight text-ink sm:text-xl">{{ t('admin.users.editTitle') }}</h2>
            </div>
            <button type="button" class="shrink-0 p-1 text-muted hover:bg-surface hover:text-ink" :aria-label="t('common.close')" @click="closeEdit">
              <X :size="18" />
            </button>
          </div>

          <form ref="editFormRef" novalidate class="space-y-3 sm:space-y-4" @submit.prevent="saveUser">
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="block">
                <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                  <User :size="15" class="text-brand-800" />
                  {{ t('auth.register.name') }}
                </span>
                <input v-model="editForm.name" name="name" type="text" required minlength="2" pattern=".*\S.*" class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" @input="editValidation.clearFieldError('name')" />
                <p v-if="editValidation.fieldErrors.value.name" class="mt-1.5 text-xs text-red-700">{{ editValidation.fieldErrors.value.name }}</p>
              </label>
              <label class="block">
                <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                  <User :size="15" class="text-brand-800" />
                  {{ t('auth.register.lastName') }}
                </span>
                <input v-model="editForm.last_name" name="last_name" type="text" required minlength="2" pattern=".*\S.*" class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" @input="editValidation.clearFieldError('last_name')" />
                <p v-if="editValidation.fieldErrors.value.last_name" class="mt-1.5 text-xs text-red-700">{{ editValidation.fieldErrors.value.last_name }}</p>
              </label>
            </div>

            <label class="block">
              <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                <AtSign :size="15" class="text-brand-800" />
                {{ t('auth.register.username') }}
              </span>
              <input v-model="editForm.username" name="username" type="text" required minlength="3" autocomplete="username" class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" @input="editValidation.clearFieldError('username')" />
              <p v-if="editValidation.fieldErrors.value.username" class="mt-1.5 text-xs text-red-700">{{ editValidation.fieldErrors.value.username }}</p>
            </label>

            <label class="block">
              <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                <Mail :size="15" class="text-brand-800" />
                {{ t('auth.register.email') }}
              </span>
              <input :value="editingUser.email" type="email" disabled class="w-full border border-line bg-surface px-3 py-2 text-sm text-muted outline-none" />
            </label>

            <div class="block">
              <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                <Users :size="15" class="text-brand-800" />
                {{ t('admin.users.columns.role') }}
              </span>
              <AppSelect v-model="editForm.role!" :options="roleOptions" :disabled="auth.user?.id === editingUser?.id" />
              <p v-if="auth.user?.id === editingUser?.id" class="mt-2 text-xs text-muted">{{ t('admin.users.cannotChangeOwnRole') }}</p>
            </div>

            <button type="submit" :disabled="isSaving" class="inline-flex w-full items-center justify-center gap-2 bg-brand-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50">
              <Save :size="16" />
              {{ isSaving ? t('common.loading') : t('admin.users.saveChanges') }}
            </button>
          </form>
        </div>
      </div>
    </Teleport>

    <Teleport to="body">
      <div
        v-if="showCreateModal"
        class="fixed inset-0 z-50 flex items-center justify-center px-4 py-4"
        role="dialog"
        aria-modal="true"
        :aria-label="t('admin.users.createTitle')"
      >
        <button type="button" class="absolute inset-0 bg-[#013972]/35" :aria-label="t('common.close')" @click="closeCreate" />
        <div class="relative z-10 w-full max-w-md border border-line border-t-2 border-t-brand-950 bg-white p-4 shadow-sm sm:p-6">
          <div class="mb-4 flex items-start justify-between gap-4 sm:mb-6">
            <div class="flex min-w-0 items-center gap-3">
              <div class="flex h-10 w-10 shrink-0 items-center justify-center bg-brand-950 text-white">
                <UserPlus :size="18" />
              </div>
              <h2 class="text-lg font-semibold tracking-tight text-ink sm:text-xl">{{ t('admin.users.createTitle') }}</h2>
            </div>
            <button type="button" class="shrink-0 p-1 text-muted hover:bg-surface hover:text-ink" :aria-label="t('common.close')" @click="closeCreate">
              <X :size="18" />
            </button>
          </div>

          <form ref="createFormRef" novalidate class="space-y-3 sm:space-y-4" @submit.prevent="createUser">
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="block">
                <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                  <User :size="15" class="text-brand-800" />
                  {{ t('auth.register.name') }}
                </span>
                <input v-model="createForm.name" name="name" type="text" required minlength="2" pattern=".*\S.*" class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" @input="createValidation.clearFieldError('name')" />
                <p v-if="createValidation.fieldErrors.value.name" class="mt-1.5 text-xs text-red-700">{{ createValidation.fieldErrors.value.name }}</p>
              </label>
              <label class="block">
                <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                  <User :size="15" class="text-brand-800" />
                  {{ t('auth.register.lastName') }}
                </span>
                <input v-model="createForm.last_name" name="last_name" type="text" required minlength="2" pattern=".*\S.*" class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" @input="createValidation.clearFieldError('last_name')" />
                <p v-if="createValidation.fieldErrors.value.last_name" class="mt-1.5 text-xs text-red-700">{{ createValidation.fieldErrors.value.last_name }}</p>
              </label>
            </div>

            <label class="block">
              <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                <AtSign :size="15" class="text-brand-800" />
                {{ t('auth.register.username') }}
              </span>
              <input v-model="createForm.username" name="username" type="text" required minlength="3" autocomplete="username" class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" @input="createValidation.clearFieldError('username')" />
              <p v-if="createValidation.fieldErrors.value.username" class="mt-1.5 text-xs text-red-700">{{ createValidation.fieldErrors.value.username }}</p>
            </label>

            <label class="block">
              <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                <Mail :size="15" class="text-brand-800" />
                {{ t('auth.register.email') }}
              </span>
              <input v-model="createForm.email" name="email" type="email" required autocomplete="email" class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" @input="createValidation.clearFieldError('email')" />
              <p v-if="createValidation.fieldErrors.value.email" class="mt-1.5 text-xs text-red-700">{{ createValidation.fieldErrors.value.email }}</p>
            </label>

            <label class="block">
              <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                <KeyRound :size="15" class="text-brand-800" />
                {{ t('auth.register.password') }}
              </span>
              <div class="relative">
                <input
                  v-model="createForm.password"
                  name="password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  autocomplete="new-password"
                  class="w-full border border-line bg-white px-3 py-2 pr-10 text-sm outline-none focus:border-brand-500"
                  @input="createValidation.clearFieldError('password')"
                />
                <button
                  type="button"
                  class="absolute inset-y-0 right-0 flex items-center px-3 text-muted hover:text-brand-800"
                  :aria-label="showPassword ? t('auth.register.hidePassword') : t('auth.register.showPassword')"
                  @click="showPassword = !showPassword"
                >
                  <EyeOff v-if="showPassword" :size="16" />
                  <Eye v-else :size="16" />
                </button>
              </div>
              <p v-if="createValidation.fieldErrors.value.password" class="mt-1.5 text-xs text-red-700">{{ createValidation.fieldErrors.value.password }}</p>
            </label>

            <div class="-mt-2 border border-line bg-surface px-3 py-2.5">
              <ul class="space-y-1.5">
                <li
                  v-for="rule in passwordRules"
                  :key="rule.label"
                  class="flex items-center gap-2 text-xs"
                  :class="rule.valid ? 'text-ink' : 'text-muted'"
                >
                  <CircleCheck v-if="rule.valid" :size="14" class="shrink-0 text-brand-500" />
                  <Circle v-else :size="14" class="shrink-0 text-muted" />
                  <span>{{ rule.label }}</span>
                </li>
              </ul>
            </div>

            <button type="submit" :disabled="!canCreate" class="inline-flex w-full items-center justify-center gap-2 bg-brand-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50">
              <UserPlus :size="16" />
              {{ isSaving ? t('common.loading') : t('admin.users.create') }}
            </button>
          </form>
        </div>
      </div>
    </Teleport>

    <AppConfirmModal
      :open="confirmAction !== null"
      :title="t('admin.users.confirmStatusTitle')"
      :message="confirmAction?.message ?? ''"
      :confirm-label="confirmAction?.confirmLabel ?? t('common.confirm')"
      :loading="isSaving"
      @cancel="closeConfirmModal"
      @confirm="confirmPendingAction"
    />
  </main>
</template>
