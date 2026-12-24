<script setup lang="ts">
import type { ToastItem } from '../stores/ui'

defineProps<{
  toasts: ToastItem[]
  globalError?: string | null
}>()

const emit = defineEmits<{
  (e: 'dismiss', id: number): void
  (e: 'clear-error'): void
}>()

const STYLE_MAP: Record<ToastItem['type'], string> = {
  success: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/90 dark:text-emerald-200',
  error: 'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/90 dark:text-rose-200',
  info: 'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/90 dark:text-sky-200',
}
</script>

<template>
  <div
    v-if="globalError"
    role="alert"
    class="flex items-center justify-between bg-rose-600 px-4 py-2 text-xs font-medium text-white"
  >
    <span>全局异常捕获：{{ globalError }}</span>
    <button type="button" class="underline hover:opacity-80" @click="emit('clear-error')">关闭</button>
  </div>

  <div class="pointer-events-none fixed right-5 bottom-5 z-50 flex flex-col gap-2">
    <div
      v-for="item in toasts"
      :key="item.id"
      class="pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-2.5 text-xs font-medium shadow-lg"
      :class="STYLE_MAP[item.type]"
    >
      <span>{{ item.message }}</span>
      <button type="button" class="opacity-70 hover:opacity-100" @click="emit('dismiss', item.id)">✕</button>
    </div>
  </div>
</template>
