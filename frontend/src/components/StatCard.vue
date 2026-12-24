<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  hint?: string
  accent?: 'indigo' | 'emerald' | 'amber' | 'sky'
}>()

const ACCENT_MAP = {
  indigo: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
}
</script>

<template>
  <div
    class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm dark:border-slate-800 dark:bg-slate-900"
  >
    <div class="flex items-center justify-between">
      <span class="text-xs font-medium text-slate-500 dark:text-slate-400">{{ label }}</span>
      <span class="rounded-lg px-2 py-0.5 text-[10px] font-semibold" :class="ACCENT_MAP[accent ?? 'indigo']">
        Vue 3
      </span>
    </div>
    <div class="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{{ value }}</div>
    <p v-if="hint" class="mt-1 text-xs text-slate-500 dark:text-slate-400">{{ hint }}</p>
  </div>
</template>
