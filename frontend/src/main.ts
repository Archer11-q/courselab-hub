import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { useUiStore } from './stores/ui'
import { registerReactWebComponents } from './bridge/registerReactWebComponent'
import './style.css'

// 注册基于 Shadow DOM 封装的 React 19 Web Components
registerReactWebComponents()

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// 全局错误捕获（延续实验六工程化规范，避免错误被吞）
app.config.errorHandler = (err) => {
  const ui = useUiStore(pinia)
  ui.setGlobalError(err instanceof Error ? err.message : String(err))
  console.error('[Vue Global Error]', err)
}

app.mount('#app')
