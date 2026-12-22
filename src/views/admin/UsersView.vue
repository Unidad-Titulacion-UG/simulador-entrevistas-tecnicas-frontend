<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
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
  <main class="mx-auto max-w-6xl px-4 py-12">
    <h1 class="text-3xl font-bold text-slate-900">
      {{ t('admin.users.title') }}
    </h1>
    <p class="mt-2 text-slate-600">
      {{ t('admin.users.description') }}
    </p>

    <div class="mt-6 space-y-3">
      <AlertMessage v-if="errorMessage">
        {{ errorMessage }}
      </AlertMessage>
      <AlertMessage v-if="successMessage" type="success">
        {{ successMessage }}
      </AlertMessage>
    </div>

    <p v-if="isLoading" class="mt-6 text-slate-600">
      {{ t('admin.users.loading') }}
    </p>

    <p v-else-if="users.length === 0" class="mt-6 text-slate-600">
      {{ t('admin.users.empty') }}
    </p>

    <div v-else class="mt-6 overflow-x-auto rounded-xl ring-1 ring-slate-200">
      <table class="w-full min-w-[720px] bg-white text-left text-sm">
        <thead class="bg-slate-50 text-slate-500">
          <tr>
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.name') }}</th>
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.username') }}</th>
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.email') }}</th>
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.role') }}</th>
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.status') }}</th>
            <th class="px-4 py-3 font-medium">{{ t('admin.users.columns.actions') }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="user in users" :key="user.id">
            <template v-if="editingId === user.id">
              <td class="px-4 py-3">
                <input
                  v-model="editForm.name"
                  class="w-full rounded border border-slate-300 px-2 py-1"
                />
                <input
                  v-model="editForm.last_name"
                  class="mt-1 w-full rounded border border-slate-300 px-2 py-1"
                />
              </td>
              <td class="px-4 py-3">
                <input
                  v-model="editForm.username"
                  class="w-full rounded border border-slate-300 px-2 py-1"
                />
              </td>
              <td class="px-4 py-3 text-slate-500">{{ user.email }}</td>
              <td class="px-4 py-3">
                <select v-model="editForm.role" class="rounded border border-slate-300 px-2 py-1">
                  <option value="student">{{ t('admin.users.roles.student') }}</option>
                  <option value="admin">{{ t('admin.users.roles.admin') }}</option>
                </select>
              </td>
              <td class="px-4 py-3"></td>
              <td class="px-4 py-3">
                <div class="flex gap-2">
                  <button
                    type="button"
                    class="rounded bg-blue-700 px-2 py-1 text-white"
                    @click="saveUser(user)"
                  >
                    {{ t('admin.users.save') }}
                  </button>
                  <button
                    type="button"
                    class="rounded px-2 py-1 text-slate-600"
                    @click="cancelEdit"
                  >
                    {{ t('admin.users.cancel') }}
                  </button>
                </div>
              </td>
            </template>
            <template v-else>
              <td class="px-4 py-3 font-medium text-slate-900">
                {{ user.name }} {{ user.last_name }}
              </td>
              <td class="px-4 py-3 text-slate-600">{{ user.username }}</td>
              <td class="px-4 py-3 text-slate-600">{{ user.email }}</td>
              <td class="px-4 py-3 text-slate-600">
                {{ t(`admin.users.roles.${user.role === 'admin' ? 'admin' : 'student'}`) }}
              </td>
              <td class="px-4 py-3">
                <span
                  class="rounded-full px-2 py-1 text-xs"
                  :class="
                    user.is_email_verified
                      ? 'bg-green-50 text-green-700'
                      : 'bg-amber-50 text-amber-700'
                  "
                >
                  {{
                    user.is_email_verified ? t('admin.users.verified') : t('admin.users.pending')
                  }}
                </span>
              </td>
              <td class="px-4 py-3">
                <div class="flex gap-2">
                  <button
                    type="button"
                    class="rounded px-2 py-1 text-blue-700 hover:underline"
                    @click="startEdit(user)"
                  >
                    {{ t('admin.users.edit') }}
                  </button>
                  <button
                    type="button"
                    class="rounded px-2 py-1 text-red-700 hover:underline"
                    @click="removeUser(user)"
                  >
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
