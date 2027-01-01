<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { AtSign, BookOpen, ChevronDown, Code2, LogIn, LogOut, Mail, Shield, User, UserPlus, Users } from '@lucide/vue'
import { Toaster } from 'vue-sonner'
import { AUTH_EXPIRED_EVENT } from '@/api/client'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import AuthModal from '@/components/AuthModal.vue'
import LoginForm from '@/components/LoginForm.vue'
import RegisterForm from '@/components/RegisterForm.vue'
import ForgotPasswordForm from '@/components/ForgotPasswordForm.vue'
import VerifyEmailModal from '@/components/VerifyEmailModal.vue'
import ResetPasswordModal from '@/components/ResetPasswordModal.vue'
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'

const { t } = useI18n()
const auth = useAuthStore()
const ui = useUiStore()
const router = useRouter()
const route = useRoute()
const showUserMenu = ref(false)
const userMenuRef = ref<HTMLElement | null>(null)

function closeUserMenu(): void {
  showUserMenu.value = false
}

function toggleUserMenu(): void {
  showUserMenu.value = !showUserMenu.value
}

function handleDocumentClick(event: MouseEvent): void {
  if (userMenuRef.value && !userMenuRef.value.contains(event.target as Node)) {
    showUserMenu.value = false
  }
}

async function handleLogout(): Promise<void> {
  closeUserMenu()
  auth.logout()
  await router.push('/')
}

function closeAuth(): void {
  ui.closeAuthModal()
}

async function handleAuthExpired(): Promise<void> {
  const hadSession = auth.isAuthenticated || Boolean(auth.user) || Boolean(localStorage.getItem('simulador-entrevistas.token'))
  if (!hadSession && route.name === 'home') return
  closeUserMenu()
  auth.logout()
  ui.closeAuthModal()
  if (route.name !== 'home') {
    await router.replace({ name: 'home' })
  }
}

function onAuthExpired(): void {
  void handleAuthExpired()
}

function onSessionActivity(): void {
  auth.ensureValidSession()
}

onMounted(async () => {
  window.addEventListener(AUTH_EXPIRED_EVENT, onAuthExpired)
  window.addEventListener('focus', onSessionActivity)
  document.addEventListener('visibilitychange', onSessionActivity)
  document.addEventListener('click', handleDocumentClick)

  auth.ensureValidSession()

  if (auth.isAuthenticated && !auth.user) {
    try {
      await auth.loadUser()
    } catch {
      await handleAuthExpired()
    }
  }
})

onUnmounted(() => {
  window.removeEventListener(AUTH_EXPIRED_EVENT, onAuthExpired)
  window.removeEventListener('focus', onSessionActivity)
  document.removeEventListener('visibilitychange', onSessionActivity)
  document.removeEventListener('click', handleDocumentClick)
})
</script>

<template>
  <div class="flex min-h-screen flex-col bg-surface text-ink">
    <Toaster position="top-right" close-button />

    <header class="border-b border-line bg-white">
      <nav class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-4">
        <RouterLink to="/" class="flex min-w-0 items-center gap-3">
          <div
            class="flex h-9 w-9 shrink-0 items-center justify-center border border-brand-300/40 bg-brand-950 text-white"
          >
            <Code2 :size="18" />
          </div>
          <div class="min-w-0 leading-tight">
            <p class="text-sm font-semibold text-ink">
              {{ t('app.name') }}
            </p>
            <p class="hidden text-xs text-muted sm:block">{{ t('app.tagline') }}</p>
          </div>
        </RouterLink>

        <div class="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
          <LanguageSwitcher />

          <template v-if="auth.isAuthenticated">
            <RouterLink
              v-if="auth.user?.role === 'admin'"
              to="/administracion/usuarios"
              class="inline-flex items-center justify-center gap-2 px-3 py-2 text-sm text-ink hover:text-brand-800 sm:justify-start"
            >
              <Users :size="16" />
              <span class="sm:inline">{{ t('nav.users') }}</span>
            </RouterLink>
            <RouterLink
              v-if="auth.user?.role === 'admin'"
              to="/administracion/preguntas"
              class="inline-flex items-center justify-center gap-2 px-3 py-2 text-sm text-ink hover:text-brand-800 sm:justify-start"
            >
              <BookOpen :size="16" />
              <span class="sm:inline">{{ t('nav.questions') }}</span>
            </RouterLink>
            <div ref="userMenuRef" class="relative">
              <button
                type="button"
                class="inline-flex w-full items-center justify-center gap-2 px-3 py-2 text-sm text-ink hover:text-brand-800 sm:w-auto sm:justify-start"
                aria-haspopup="menu"
                :aria-expanded="showUserMenu"
                @click="toggleUserMenu"
              >
                <User :size="16" />
                <span class="sm:inline">{{ auth.user?.username ?? t('nav.home') }}</span>
                <ChevronDown :size="14" class="text-muted transition-transform" :class="{ 'rotate-180': showUserMenu }" />
              </button>

              <div
                v-if="showUserMenu && auth.user"
                class="z-20 mt-2 w-full border border-line bg-white p-4 shadow-sm sm:absolute sm:right-0 sm:mt-2 sm:w-72"
                role="menu"
              >
                <div class="space-y-3 text-sm">
                  <div class="flex items-start gap-3">
                    <User :size="15" class="mt-0.5 shrink-0 text-brand-800" />
                    <div class="min-w-0">
                      <p class="text-xs text-muted">{{ t('profile.fields.name') }}</p>
                      <p class="font-medium text-ink">{{ auth.user.name }} {{ auth.user.last_name }}</p>
                    </div>
                  </div>
                  <div class="flex items-start gap-3">
                    <AtSign :size="15" class="mt-0.5 shrink-0 text-brand-800" />
                    <div class="min-w-0">
                      <p class="text-xs text-muted">{{ t('profile.fields.username') }}</p>
                      <p class="font-medium text-ink">{{ auth.user.username }}</p>
                    </div>
                  </div>
                  <div class="flex items-start gap-3">
                    <Mail :size="15" class="mt-0.5 shrink-0 text-brand-800" />
                    <div class="min-w-0">
                      <p class="text-xs text-muted">{{ t('profile.fields.email') }}</p>
                      <p class="break-all font-medium text-ink">{{ auth.user.email }}</p>
                    </div>
                  </div>
                  <div class="flex items-start gap-3">
                    <Shield :size="15" class="mt-0.5 shrink-0 text-brand-800" />
                    <div class="min-w-0">
                      <p class="text-xs text-muted">{{ t('profile.fields.role') }}</p>
                      <p class="font-medium text-ink">{{ auth.user.role }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <button
              type="button"
              class="inline-flex items-center justify-center gap-2 border border-line px-3 py-2 text-sm text-ink hover:border-brand-300 hover:text-brand-800 sm:justify-start"
              @click="handleLogout"
            >
              <LogOut :size="16" />
              <span class="sm:inline">{{ t('nav.logout') }}</span>
            </button>
          </template>
          <template v-else>
            <button
              type="button"
              class="inline-flex items-center justify-center gap-2 whitespace-nowrap px-3 py-2 text-sm text-ink hover:text-brand-800"
              @click="ui.openAuthModal('login')"
            >
              <LogIn :size="16" />
              <span>{{ t('nav.login') }}</span>
            </button>
            <button
              type="button"
              class="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-brand-950 px-3 py-2 text-sm font-medium text-white hover:bg-brand-800"
              @click="ui.openAuthModal('register')"
            >
              <UserPlus :size="16" />
              <span>{{ t('nav.register') }}</span>
            </button>
          </template>
        </div>
      </nav>
    </header>

    <div class="flex-1" :class="{ 'flex flex-col justify-center': route.meta.centerContent }">
      <RouterView />
    </div>

    <footer class="border-t border-line bg-white">
      <div class="mx-auto flex max-w-6xl flex-col items-start gap-2 px-4 py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <p>{{ t('app.name') }}</p>
        <p>{{ t('footer.rights') }}</p>
      </div>
    </footer>

    <AuthModal :open="ui.authModal === 'login'" :title="t('auth.login.title')" @close="closeAuth">
      <LoginForm />
    </AuthModal>

    <AuthModal
      :open="ui.authModal === 'register'"
      :title="t('auth.register.title')"
      @close="closeAuth"
    >
      <RegisterForm />
    </AuthModal>

    <AuthModal
      :open="ui.authModal === 'forgot'"
      :title="t('auth.forgotPassword.title')"
      @close="closeAuth"
    >
      <ForgotPasswordForm />
    </AuthModal>

    <VerifyEmailModal />
    <ResetPasswordModal />
  </div>
</template>
