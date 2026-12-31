import { createRouter, createWebHistory } from 'vue-router'
import { toast } from 'vue-sonner'
import { getErrorMessage } from '@/api/errors'
import { i18n } from '@/i18n'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
      meta: { centerContent: true },
    },
    {
      path: '/login',
      name: 'login',
      redirect: () => {
        const ui = useUiStore()
        ui.openAuthModal('login')
        return { name: 'home' }
      },
    },
    {
      path: '/registro',
      name: 'register',
      redirect: () => {
        const ui = useUiStore()
        ui.openAuthModal('register')
        return { name: 'home' }
      },
    },
    {
      path: '/recuperar-contrasena',
      name: 'forgot-password',
      redirect: () => {
        const ui = useUiStore()
        ui.openAuthModal('forgot')
        return { name: 'home' }
      },
    },
    {
      path: '/verificar-correo',
      name: 'verify-email-es',
      redirect: (to) => ({ path: '/verify-email', query: to.query }),
    },
    {
      path: '/verify-email',
      name: 'verify-email',
      redirect: (to) => {
        const ui = useUiStore()
        const token = to.query.token
        ui.openVerifyEmailModal(typeof token === 'string' ? token : '')
        return { name: 'home', query: {}, hash: '' }
      },
    },
    {
      path: '/restablecer-contrasena',
      name: 'reset-password-es',
      redirect: (to) => ({ path: '/reset-password', query: to.query }),
    },
    {
      path: '/reset-password',
      name: 'reset-password',
      redirect: (to) => {
        const ui = useUiStore()
        const token = to.query.token
        if (typeof token === 'string' && token) {
          ui.openResetPasswordModal(token)
        }
        return { name: 'home', query: {}, hash: '' }
      },
    },
    {
      path: '/perfil',
      name: 'profile',
      component: () => import('@/views/ProfileView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/administracion/usuarios',
      name: 'admin-users',
      component: () => import('@/views/admin/UsersView.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/administracion/preguntas',
      name: 'admin-questions',
      component: () => import('@/views/admin/QuestionsView.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (auth.isAuthenticated && !auth.user) {
    try {
      await auth.loadUser()
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, i18n.global.t('auth.sessionExpired')))
      auth.logout()
      if (to.name !== 'home') {
        return { name: 'home' }
      }
    }
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    const ui = useUiStore()
    ui.openAuthModal('login')
    return { name: 'home' }
  }

  if (to.meta.requiresAdmin && auth.user?.role !== 'admin') {
    return { name: 'profile' }
  }

  return true
})

export default router
