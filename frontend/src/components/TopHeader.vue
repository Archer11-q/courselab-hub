<script setup lang="ts">
import { Sun, Moon, LogOut, RefreshCw } from 'lucide-vue-next'
import type { User } from '../types'

defineProps<{
  title: string
  user: User | null
  theme: 'light' | 'dark'
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'toggle-theme'): void
  (e: 'refresh'): void
  (e: 'logout'): void
}>()

const ROLE_LABELS: Record<string, string> = {
  student: '学生',
  ta: '课程助教',
  teacher: '任课教师',
}
</script>

<template>
  <header
    class="flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-6 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90"
  >
    <div class="flex items-center gap-3">
      <h1 class="text-lg font-bold tracking-tight text-slate-900 dark:text-white">{{ title }}</h1>
      <span class="hidden rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex dark:bg-emerald-950/60 dark:text-emerald-300">
        SQLite 持久化已连接
      </span>
    </div>

    <div class="flex items-center gap-2.5">
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        :disabled="loading"
        @click="emit('refresh')"
      >
        <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': loading }" />
        <span>刷新数据</span>
      </button>

      <button
        type="button"
        aria-label="切换明暗主题"
        class="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        @click="emit('toggle-theme')"
      >
        <Sun v-if="theme === 'dark'" class="h-4 w-4 text-amber-400" />
        <Moon v-else class="h-4 w-4" />
      </button>

      <div v-if="user" class="flex items-center gap-2.5 border-l border-slate-200 pl-3 dark:border-slate-800">
        <div
          class="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
          :style="{ backgroundColor: user.avatarColor }"
        >
          {{ user.username.slice(0, 2).toUpperCase() }}
        </div>
        <div class="hidden text-left text-xs md:block">
          <div class="font-semibold text-slate-800 dark:text-slate-100">{{ user.displayName }}</div>
          <div class="text-[11px] text-slate-500">{{ ROLE_LABELS[user.role] ?? user.role }} · {{ user.studentId }}</div>
        </div>
        <button
          type="button"
          class="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60"
          title="退出登录"
          @click="emit('logout')"
        >
          <LogOut class="h-4 w-4" />
        </button>
      </div>
    </div>
  </header>
</template>
