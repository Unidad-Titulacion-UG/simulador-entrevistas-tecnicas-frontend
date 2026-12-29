<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  AtSign,
  Circle,
  CircleCheck,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Mail,
  Pencil,
  Save,
  Search,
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
})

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

  return users.value.filter((user) => {
    const matchesSearch =
      !search ||
      [user.name, user.last_name, user.username, user.email]
        .join(' ')
        .toLowerCase()
        .includes(search)
    const matchesRole = !filters.role || user.role === filters.role
    const isActive = user.deleted_at === null
    const matchesStatus = !filters.status || (filters.status === 'active' ? isActive : !isActive)

    return matchesSearch && matchesRole && matchesStatus
  })
})

async function loadUsers(): Promise<void> {
  isLoading.value = true

  try {
    users.value = await usersApi.list()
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
}

function closeEdit(): void {
  editingUser.value = null
}

function openCreate(): void {
  createForm.name = ''
  createForm.last_name = ''
  createForm.username = ''
  createForm.email = ''
  createForm.password = ''
  showPassword.value = false
  showCreateModal.value = true
}

function closeCreate(): void {
  showCreateModal.value = false
  showPassword.value = false
}

async function saveUser(): Promise<void> {
  if (!editingUser.value) return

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
  if (!isPasswordValid.value) return

  isSaving.value = true

  try {
    const response = await usersApi.create({ ...createForm })
    users.value = [...users.value, response.user as ManagedUser].sort((a, b) => a.id - b.id)
    closeCreate()
    toast.success(getSuccessMessage(response, t('admin.users.created')))
  } catch (error: unknown) {
    toast.error(getErrorMessage(error, t('auth.errors.generic')))
  } finally {
    isSaving.value = false
  }
}

async function toggleUserStatus(user: ManagedUser): Promise<void> {
  const isActive = user.deleted_at === null

  if (isActive && auth.user?.id === user.id) {
    toast.error(t('admin.users.cannotDisableSelf'))
    return
  }

  const confirmed = window.confirm(
    isActive
      ? t('admin.users.confirmDisable', { username: user.username })
      : t('admin.users.confirmEnable', { username: user.username }),
  )

  if (!confirmed) return

  try {
    const updatedUser = await usersApi.updateStatus(user.id, !isActive)
    users.value = users.value.map((item) => (item.id === updatedUser.id ? updatedUser : item))
    toast.success(isActive ? t('admin.users.disabled') : t('admin.users.enabled'))
  } catch (error: unknown) {
    toast.error(getErrorMessage(error, t('admin.users.error')))
  }
}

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
        <label>
          <span class="mb-1 block text-xs font-medium text-muted">{{ t('admin.users.roleFilter') }}</span>
          <select v-model="filters.role" class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500">
            <option value="">{{ t('admin.users.allRoles') }}</option>
            <option value="admin">{{ t('admin.users.roles.admin') }}</option>
            <option value="student">{{ t('admin.users.roles.student') }}</option>
          </select>
        </label>
        <label>
          <span class="mb-1 block text-xs font-medium text-muted">{{ t('admin.users.statusFilter') }}</span>
          <select v-model="filters.status" class="w-full border border-line px-3 py-2 text-sm outline-none focus:border-brand-500">
            <option value="">{{ t('admin.users.allStatuses') }}</option>
            <option value="active">{{ t('admin.users.active') }}</option>
            <option value="inactive">{{ t('admin.users.inactive') }}</option>
          </select>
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
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.name') }}</th>
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.username') }}</th>
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.email') }}</th>
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.role') }}</th>
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.status') }}</th>
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.actions') }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr
            v-for="user in filteredUsers"
            :key="user.id"
            class="align-top"
            :class="user.deleted_at ? 'bg-slate-50/80 text-muted' : ''"
          >
            <td class="px-4 py-3 font-medium" :class="user.deleted_at ? 'text-muted' : 'text-ink'">
              {{ user.name }} {{ user.last_name }}
            </td>
            <td class="px-4 py-3 text-muted">{{ user.username }}</td>
            <td class="px-4 py-3 text-muted">{{ user.email }}</td>
            <td class="px-4 py-3 text-muted">
              {{ t(`admin.users.roles.${user.role === 'admin' ? 'admin' : 'student'}`) }}
            </td>
            <td class="px-4 py-3">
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
            </td>
            <td class="px-4 py-3">
              <div class="flex flex-wrap gap-2">
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 border border-line px-2.5 py-1.5 text-xs text-ink hover:border-brand-300 hover:text-brand-800"
                  @click="startEdit(user)"
                >
                  <Pencil :size="14" />
                  {{ t('admin.users.edit') }}
                </button>
                <button
                  type="button"
                  class="inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs"
                  :class="
                    user.deleted_at
                      ? 'border-emerald-200 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50'
                      : 'border-slate-300 text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                  "
                  @click="toggleUserStatus(user)"
                >
                  <UserCheck v-if="user.deleted_at" :size="14" />
                  <UserX v-else :size="14" />
                  {{ user.deleted_at ? t('admin.users.enable') : t('admin.users.disable') }}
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

          <form class="space-y-3 sm:space-y-4" @submit.prevent="saveUser">
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="block">
                <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                  <User :size="15" class="text-brand-800" />
                  {{ t('auth.register.name') }}
                </span>
                <input v-model="editForm.name" type="text" required class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" />
              </label>
              <label class="block">
                <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                  <User :size="15" class="text-brand-800" />
                  {{ t('auth.register.lastName') }}
                </span>
                <input v-model="editForm.last_name" type="text" required class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" />
              </label>
            </div>

            <label class="block">
              <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                <AtSign :size="15" class="text-brand-800" />
                {{ t('auth.register.username') }}
              </span>
              <input v-model="editForm.username" type="text" required minlength="3" autocomplete="username" class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" />
            </label>

            <label class="block">
              <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                <Mail :size="15" class="text-brand-800" />
                {{ t('auth.register.email') }}
              </span>
              <input :value="editingUser.email" type="email" disabled class="w-full border border-line bg-surface px-3 py-2 text-sm text-muted outline-none" />
            </label>

            <label class="block">
              <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                <Users :size="15" class="text-brand-800" />
                {{ t('admin.users.columns.role') }}
              </span>
              <select v-model="editForm.role" class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500">
                <option value="student">{{ t('admin.users.roles.student') }}</option>
                <option value="admin">{{ t('admin.users.roles.admin') }}</option>
              </select>
            </label>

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

          <form class="space-y-3 sm:space-y-4" @submit.prevent="createUser">
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="block">
                <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                  <User :size="15" class="text-brand-800" />
                  {{ t('auth.register.name') }}
                </span>
                <input v-model="createForm.name" type="text" required class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" />
              </label>
              <label class="block">
                <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                  <User :size="15" class="text-brand-800" />
                  {{ t('auth.register.lastName') }}
                </span>
                <input v-model="createForm.last_name" type="text" required class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" />
              </label>
            </div>

            <label class="block">
              <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                <AtSign :size="15" class="text-brand-800" />
                {{ t('auth.register.username') }}
              </span>
              <input v-model="createForm.username" type="text" required minlength="3" autocomplete="username" class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" />
            </label>

            <label class="block">
              <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                <Mail :size="15" class="text-brand-800" />
                {{ t('auth.register.email') }}
              </span>
              <input v-model="createForm.email" type="email" required autocomplete="email" class="w-full border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand-500" />
            </label>

            <label class="block">
              <span class="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
                <KeyRound :size="15" class="text-brand-800" />
                {{ t('auth.register.password') }}
              </span>
              <div class="relative">
                <input
                  v-model="createForm.password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  autocomplete="new-password"
                  class="w-full border border-line bg-white px-3 py-2 pr-10 text-sm outline-none focus:border-brand-500"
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
  </main>
</template>
