import { defineStore } from 'pinia'
import { ref } from 'vue'
import { crossFrameworkBus } from '../bridge/crossFrameworkBus'

export interface ToastItem {
  id: number
  type: 'success' | 'error' | 'info'
  message: string
}

export const useUiStore = defineStore('ui', () => {
  const theme = ref<'light' | 'dark'>((localStorage.getItem('courselab_theme') as 'light' | 'dark') || 'light')
  const toasts = ref<ToastItem[]>([])
  const globalError = ref<string | null>(null)
  let nextId = 1

  function applyTheme(mode: 'light' | 'dark'): void {
    theme.value = mode
    localStorage.setItem('courselab_theme', mode)
    document.documentElement.classList.toggle('dark', mode === 'dark')
    crossFrameworkBus.setTheme(mode, 'Vue -> React')
  }

  function toggleTheme(): void {
    applyTheme(theme.value === 'light' ? 'dark' : 'light')
  }

  function pushToast(message: string, type: ToastItem['type'] = 'info'): void {
    const id = nextId++
    toasts.value.push({ id, type, message })
    setTimeout(() => {
      dismissToast(id)
    }, 3500)
  }

  function dismissToast(id: number): void {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function setGlobalError(msg: string | null): void {
    globalError.value = msg
  }

  return {
    theme,
    toasts,
    globalError,
    applyTheme,
    toggleTheme,
    pushToast,
    dismissToast,
    setGlobalError,
  }
})
