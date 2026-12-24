<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { LayoutDashboard, BookOpen, KanbanSquare, Code2, Cpu } from 'lucide-vue-next'

const route = useRoute()

const navItems = [
  { to: '/', label: '学情仪表盘', badge: 'Vue+React', icon: LayoutDashboard },
  { to: '/courses', label: '课程管理', badge: 'Vue 3', icon: BookOpen },
  { to: '/labs', label: '实验项目协作', badge: 'React看板', icon: KanbanSquare },
  { to: '/snippets', label: '代码片段库', badge: 'React+WC', icon: Code2 },
  { to: '/architecture', label: '跨框架观测台', badge: 'Bridge', icon: Cpu },
]

const currentPath = computed(() => route.path)
</script>

<template>
  <aside class="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
    <div class="flex items-center gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
      <div
        class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-sm font-bold text-white shadow-sm"
      >
        CL
      </div>
      <div>
        <div class="text-sm font-bold tracking-tight text-slate-900 dark:text-white">智课协作</div>
        <div class="text-[11px] text-slate-500 dark:text-slate-400">CourseLab Hub</div>
      </div>
    </div>

    <nav class="flex-1 space-y-1 p-3" aria-label="主导航">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all"
        :class="
          currentPath === item.to
            ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
        "
      >
        <span class="flex items-center gap-2.5">
          <component :is="item.icon" class="h-4 w-4" />
          <span>{{ item.label }}</span>
        </span>
        <span
          class="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
          :class="
            currentPath === item.to
              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/80 dark:text-indigo-200'
              : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
          "
        >
          {{ item.badge }}
        </span>
      </RouterLink>
    </nav>

    <div class="border-t border-slate-200 p-4 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
      <div class="font-semibold text-slate-700 dark:text-slate-300">技术栈状态</div>
      <div class="mt-1.5 flex flex-wrap gap-1.5">
        <span class="micro-badge-vue">Vue 3.5 宿主</span>
        <span class="micro-badge-react">React 19 微组件</span>
      </div>
    </div>
  </aside>
</template>
