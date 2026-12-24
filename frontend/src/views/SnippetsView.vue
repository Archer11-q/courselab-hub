<script setup lang="ts">
import { computed, ref } from 'vue'
import { useWorkspaceStore } from '../stores/workspace'
import { useUiStore } from '../stores/ui'
import ReactMicroHost from '../bridge/ReactMicroHost.vue'
import { ReactCodePlayground } from '../react-components/ReactCodePlayground'
import type { CodeSnippet } from '../types'

const workspace = useWorkspaceStore()
const ui = useUiStore()
const pingCount = ref(0)

async function handleLike(snippetId: number): Promise<void> {
  try {
    await workspace.likeSnippet(snippetId)
    ui.pushToast('已点赞代码片段', 'success')
  } catch (err) {
    ui.pushToast(err instanceof Error ? err.message : '操作失败', 'error')
  }
}

async function handleCreate(payload: {
  courseId: number
  title: string
  language: CodeSnippet['language']
  tags: string[]
  code: string
}): Promise<void> {
  try {
    await workspace.createSnippet(payload)
    ui.pushToast('代码片段已持久化到 SQLite 数据库', 'success')
  } catch (err) {
    ui.pushToast(err instanceof Error ? err.message : '发布失败', 'error')
  }
}

function handleWebComponentPing(): void {
  pingCount.value += 1
  ui.pushToast(`收到 Web Component <react-status-badge> 的第 ${pingCount.value} 次 CustomEvent 心跳`, 'info')
}

const playgroundProps = computed(() => ({
  snippets: workspace.snippets,
  courses: workspace.courses,
  onLike: handleLike,
  onCreate: handleCreate,
}))
</script>

<template>
  <div class="space-y-5">
    <!-- 顶部演示标准 Web Component 封装的 React 19 微组件（Shadow DOM 样式隔离） -->
    <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900">
      <div>
        <div class="text-xs font-bold text-slate-800 dark:text-slate-100">
          Web Component 跨框架封装演示（Shadow DOM + CustomEvent）
        </div>
        <div class="mt-0.5 text-[11px] text-slate-500">
          右侧徽章是封装为自定义标签 <code>&lt;react-status-badge&gt;</code> 的 React 19 组件，点击可向 Vue 3 派发标准 DOM 事件
        </div>
      </div>
      <react-status-badge
        label="React 19 Shadow DOM 徽章"
        status="online"
        :count="workspace.snippets.length"
        @badge-ping="handleWebComponentPing"
      />
    </div>

    <!-- 主体：嵌入 React 19 代码片段工作台 -->
    <ReactMicroHost
      :component="ReactCodePlayground"
      :component-props="playgroundProps"
      micro-name="ReactCodePlayground"
    />
  </div>
</template>
