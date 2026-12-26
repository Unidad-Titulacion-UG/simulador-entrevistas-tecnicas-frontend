<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Pencil, Save, Trash2, Users, X } from '@lucide/vue'
import AlertMessage from '@/components/AlertMessage.vue'
import { usersApi } from '@/api/users'
import { getErrorMessage } from '@/api/errors'
import { useAuthStore } from '@/stores/auth'
import type { ManagedUser, UserUpdateRequest } from '@/types/api'

const { t } = useI18n()
const auth = useAuthStore()

const users = ref<ManagedUser[]>([])
const isLoading = ref(true)
const errorMessage = ref('')
const successMessage = ref('')
const editingId = ref<number | null>(null)
const editForm = reactive<UserUpdateRequest>({})

function clearMessages(): void {
  errorMessage.value = ''
  successMessage.value = ''
}

async function loadUsers(): Promise<void> {
  clearMessages()
  isLoading.value = true

  try {
    users.value = await usersApi.list()
  } catch (error: unknown) {
    errorMessage.value = getErrorMessage(error, t('admin.users.error'))
  } finally {
    isLoading.value = false
  }
}

function startEdit(user: ManagedUser): void {
  clearMessages()
  editingId.value = user.id
  editForm.name = user.name
  editForm.last_name = user.last_name
  editForm.username = user.username
  editForm.role = user.role === 'admin' ? 'admin' : 'student'
}

function cancelEdit(): void {
  editingId.value = null
}

async function saveUser(user: ManagedUser): Promise<void> {
  clearMessages()

  try {
    const updatedUser = await usersApi.update(user.id, editForm)
    users.value = users.value.map((item) => (item.id === updatedUser.id ? updatedUser : item))
    editingId.value = null
    successMessage.value = t('admin.users.updated')
  } catch (error: unknown) {
    errorMessage.value = getErrorMessage(error, t('admin.users.error'))
  }
}

async function removeUser(user: ManagedUser): Promise<void> {
  clearMessages()

  if (auth.user?.id === user.id) {
    errorMessage.value = t('admin.users.cannotDeleteSelf')
    return
  }

  if (!window.confirm(t('admin.users.confirmDelete', { username: user.username }))) {
    return
  }

  try {
    await usersApi.remove(user.id)
    users.value = users.value.filter((item) => item.id !== user.id)
    successMessage.value = t('admin.users.deleted')
  } catch (error: unknown) {
    errorMessage.value = getErrorMessage(error, t('admin.users.error'))
  }
}

onMounted(loadUsers)
</script>

<template>
  <main class="mx-auto max-w-6xl px-4 py-10">
    <div class="mb-6 border-b border-line pb-5">
      <p class="inline-flex items-center gap-2 font-mono text-xs tracking-wide text-brand-800 uppercase">
        <Users :size="14" />
        admin
      </p>
      <h1 class="mt-2 text-2xl font-semibold tracking-tight text-ink">
        {{ t('admin.users.title') }}
      </h1>
      <p class="mt-2 text-sm text-muted">
        {{ t('admin.users.description') }}
      </p>
    </div>

    <div class="space-y-3">
      <AlertMessage v-if="errorMessage">
        {{ errorMessage }}
      </AlertMessage>
      <AlertMessage v-if="successMessage" type="success">
        {{ successMessage }}
      </AlertMessage>
    </div>

    <div v-if="isLoading" class="mt-6 flex items-center gap-2 text-sm text-muted">
      <span class="h-4 w-4 animate-spin border-2 border-line border-t-brand-800"></span>
      {{ t('admin.users.loading') }}
    </div>

    <p v-else-if="users.length === 0" class="mt-6 text-sm text-muted">
      {{ t('admin.users.empty') }}
    </p>

    <div v-else class="mt-6 overflow-x-auto border border-line bg-white">
      <table class="w-full min-w-[760px] text-left text-sm">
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
          <tr v-for="user in users" :key="user.id" class="align-top">
            <template v-if="editingId === user.id">
              <td class="px-4 py-3">
                <input v-model="editForm.name" class="w-full border border-line px-2 py-1.5 text-sm outline-none focus:border-brand-500" />
                <input
                  v-model="editForm.last_name"
                  class="mt-2 w-full border border-line px-2 py-1.5 text-sm outline-none focus:border-brand-500"
                />
              </td>
              <td class="px-4 py-3">
                <input v-model="editForm.username" class="w-full border border-line px-2 py-1.5 text-sm outline-none focus:border-brand-500" />
              </td>
              <td class="px-4 py-3 text-muted">{{ user.email }}</td>
              <td class="px-4 py-3">
                <select v-model="editForm.role" class="border border-line bg-white px-2 py-1.5 text-sm outline-none focus:border-brand-500">
                  <option value="student">{{ t('admin.users.roles.student') }}</option>
                  <option value="admin">{{ t('admin.users.roles.admin') }}</option>
                </select>
              </td>
              <td class="px-4 py-3"></td>
              <td class="px-4 py-3">
                <div class="flex gap-2">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 bg-brand-950 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-brand-800"
                    @click="saveUser(user)"
                  >
                    <Save :size="14" />
                    {{ t('admin.users.save') }}
                  </button>
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 border border-line px-2.5 py-1.5 text-xs text-muted hover:text-ink"
                    @click="cancelEdit"
                  >
                    <X :size="14" />
                    {{ t('admin.users.cancel') }}
                  </button>
                </div>
              </td>
            </template>
            <template v-else>
              <td class="px-4 py-3 font-medium text-ink">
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
                <div class="flex gap-3">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 text-brand-800 hover:text-brand-950"
                    @click="startEdit(user)"
                  >
                    <Pencil :size="14" />
                    {{ t('admin.users.edit') }}
                  </button>
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 text-red-700 hover:text-red-800"
                    @click="removeUser(user)"
                  >
                    <Trash2 :size="14" />
                    {{ t('admin.users.delete') }}
                  </button>
                </div>
              </td>
            </template>
          </tr>
        </tbody>
      </table>
    </div>
  </main>
</template>
