<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { crossFrameworkBus } from '../bridge/crossFrameworkBus'
import { useUiStore } from '../stores/ui'
import type { CrossFrameworkEvent } from '../types'

const ui = useUiStore()
const events = ref<CrossFrameworkEvent[]>(crossFrameworkBus.getSnapshot().events)
let unsubscribe: (() => void) | null = null

onMounted(() => {
  unsubscribe = crossFrameworkBus.subscribe(() => {
    events.value = crossFrameworkBus.getSnapshot().events
  })
})

onBeforeUnmount(() => {
  unsubscribe?.()
})

function sendTestBroadcast(): void {
  crossFrameworkBus.recordEvent(
    'Vue -> React',
    'bridge:diagnostics',
    `Vue 3 宿主向全部 React 19 微组件广播主题状态（${ui.theme}）`,
  )
  ui.pushToast('已向跨框架事件总线发送诊断广播', 'info')
}
</script>

<template>
  <div class="space-y-6">
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div class="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <span class="micro-badge-vue">模式一：Bridge 桥接宿主</span>
        <h3 class="mt-3 text-sm font-bold text-slate-900 dark:text-white">ReactMicroHost.vue</h3>
        <p class="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          在 Vue 3 <code>onMounted</code> 生命周期中调用 React 19 <code>createRoot</code> 挂载子树，使用 <code>watch</code> 深度监听响应式 Props 变更并自动重渲染，内建 React ErrorBoundary 异常隔离与 <code>onBeforeUnmount</code> 卸载清理。
        </p>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <span class="micro-badge-react">模式二：跨框架状态同步</span>
        <h3 class="mt-3 text-sm font-bold text-slate-900 dark:text-white">crossFrameworkBus.ts</h3>
        <p class="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          采用不可变快照 + 发布订阅模式，Vue 3 Pinia 写入状态，React 19 通过标准 Hook <code>useSyncExternalStore</code> 零撕裂订阅，实现主题切换、图表筛选与任务流转的双向通信。
        </p>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <span class="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700 dark:bg-violet-950/70 dark:text-violet-300">
          模式三：Web Components
        </span>
        <h3 class="mt-3 text-sm font-bold text-slate-900 dark:text-white">&lt;react-status-badge&gt;</h3>
        <p class="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          基于浏览器原生 Custom Elements + Shadow DOM 封装 React 19 组件，提供 CSS 样式隔离，通过 <code>CustomEvent({ composed: true })</code> 与 Vue 3 宿主通信。
        </p>
      </div>
    </div>

    <div class="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="text-sm font-bold text-slate-900 dark:text-white">Vue 3 ↔ React 19 实时跨框架通信事件流</h3>
          <p class="mt-0.5 text-xs text-slate-500">每次挂载、主题同步、图表反选、看板操作均会实时记录于此</p>
        </div>
        <div class="flex items-center gap-2">
          <react-status-badge label="WebComponent 探针" status="syncing" :count="events.length" />
          <button
            type="button"
            class="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            @click="sendTestBroadcast"
          >
            发送 Vue → React 诊断广播
          </button>
        </div>
      </div>

      <div v-if="events.length === 0" class="rounded-xl border border-dashed border-slate-300 py-10 text-center text-xs text-slate-400 dark:border-slate-700">
        暂无事件记录，请切换主题或操作仪表盘/看板中的 React 微组件。
      </div>

      <div v-else class="max-h-96 space-y-2 overflow-y-auto pr-1">
        <div
          v-for="ev in events"
          :key="ev.id"
          class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950"
        >
          <div class="flex items-center gap-2.5">
            <span class="font-mono text-[11px] text-slate-400">{{ ev.timestamp }}</span>
            <span
              class="rounded-md px-2 py-0.5 text-[10px] font-bold"
              :class="{
                'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300': ev.direction === 'Vue -> React',
                'bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300': ev.direction === 'React -> Vue',
                'bg-violet-100 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300': ev.direction === 'WebComponent',
              }"
            >
              {{ ev.direction }}
            </span>
            <span class="font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">{{ ev.channel }}</span>
            <span class="text-slate-700 dark:text-slate-200">{{ ev.payloadSummary }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
