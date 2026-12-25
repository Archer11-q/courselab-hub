import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/auth'
import { useUiStore } from './stores/ui'
import { registerReactWebComponents } from './bridge/registerReactWebComponent'
import './style.css'

// 注册基于 Shadow DOM 封装的 React 19 Web Components
registerReactWebComponents()

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// 401 未授权事件联动：清理用户态并重定向至登录页，避免幽灵登录态
window.addEventListener('auth:unauthorized', () => {
  const auth = useAuthStore(pinia)
  const ui = useUiStore(pinia)
  if (auth.isAuthenticated || auth.user) {
    auth.logout()
    ui.pushToast('登录状态已失效，请重新登录', 'error')
  }
  if (router.currentRoute.value.path !== '/login') {
    router.push({ path: '/login', query: { redirect: router.currentRoute.value.fullPath } })
  }
})

// 全局错误捕获（延续实验六工程化规范，避免错误被吞）
app.config.errorHandler = (err) => {
  const ui = useUiStore(pinia)
  ui.setGlobalError(err instanceof Error ? err.message : String(err))
  console.error('[Vue Global Error]', err)
}

app.mount('#app')
