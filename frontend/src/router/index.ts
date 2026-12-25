import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = createRouter({
  history:
    import.meta.env.VITE_STATIC_DEMO === 'true'
      ? createWebHashHistory(import.meta.env.BASE_URL)
      : createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      name: 'dashboard',
      component: () => import('../views/DashboardView.vue'),
      meta: { requiresAuth: true, title: '学情与实验仪表盘' },
    },
    {
      path: '/courses',
      name: 'courses',
      component: () => import('../views/CoursesView.vue'),
      meta: { requiresAuth: true, title: '课程管理' },
    },
    {
      path: '/labs',
      name: 'labs',
      component: () => import('../views/LabsView.vue'),
      meta: { requiresAuth: true, title: '实验项目协作' },
    },
    {
      path: '/snippets',
      name: 'snippets',
      component: () => import('../views/SnippetsView.vue'),
      meta: { requiresAuth: true, title: '代码片段协作库' },
    },
    {
      path: '/architecture',
      name: 'architecture',
      component: () => import('../views/ArchitectureView.vue'),
      meta: { requiresAuth: true, title: '跨框架微组件观测台' },
    },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (to.path === '/login' && auth.isAuthenticated) {
    return { path: '/' }
  }
  return true
})

export default router
