import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { apiClient, getStoredToken, setStoredToken } from '../api/client'
import type { User } from '../types'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getStoredToken())
  const user = ref<User | null>(null)
  const loading = ref(false)

  const isAuthenticated = computed(() => Boolean(token.value))
  const canGrade = computed(() => user.value?.role === 'teacher' || user.value?.role === 'ta')

  async function login(username: string, password: string): Promise<void> {
    loading.value = true
    try {
      const { data } = await apiClient.post<{ token: string; user: User }>('/auth/login', {
        username,
        password,
      })
      token.value = data.token
      user.value = data.user
      setStoredToken(data.token)
    } finally {
      loading.value = false
    }
  }

  async function fetchCurrentUser(): Promise<void> {
    if (!token.value) return
    try {
      const { data } = await apiClient.get<{ user: User }>('/auth/me')
      user.value = data.user
    } catch {
      logout()
    }
  }

  function logout(): void {
    token.value = null
    user.value = null
    setStoredToken(null)
  }

  return {
    token,
    user,
    loading,
    isAuthenticated,
    canGrade,
    login,
    fetchCurrentUser,
    logout,
  }
})
