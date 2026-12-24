<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useWorkspaceStore } from '../stores/workspace'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'
import ReactMicroHost from '../bridge/ReactMicroHost.vue'
import LabSubmitModal from '../components/LabSubmitModal.vue'
import { ReactKanbanBoard } from '../react-components/ReactKanbanBoard'
import type { LabPriority, LabStatus, LabTask } from '../types'

const route = useRoute()
const workspace = useWorkspaceStore()
const auth = useAuthStore()
const ui = useUiStore()

const selectedCourseId = ref<number | 'all'>('all')
const activeLab = ref<LabTask | null>(null)
const modalVisible = ref(false)
const showCreate = ref(false)
const newLab = ref({
  courseId: 1,
  title: '',
  description: '',
  priority: 'medium' as LabPriority,
  dueDate: '2027-01-19',
})

watch(
  () => route.query.courseId,
  (val) => {
    selectedCourseId.value = val ? Number(val) : 'all'
  },
  { immediate: true },
)

const visibleLabs = computed(() => {
  if (selectedCourseId.value === 'all') return workspace.labs
  return workspace.labs.filter((l) => l.courseId === selectedCourseId.value)
})

async function handleStatusChange(labId: number, status: LabStatus): Promise<void> {
  try {
    await workspace.updateLabStatus(labId, status)
    ui.pushToast(`实验状态已同步更新至 SQLite（${status}）`, 'success')
  } catch (err) {
    ui.pushToast(err instanceof Error ? err.message : '更新状态失败', 'error')
  }
}

function handleOpenSubmit(lab: LabTask): void {
  activeLab.value = lab
  modalVisible.value = true
}

async function handleLabSubmit(payload: { labId: number; repoUrl: string; submissionNotes: string }): Promise<void> {
  try {
    await workspace.submitLab(payload.labId, payload.repoUrl, payload.submissionNotes)
    modalVisible.value = false
    ui.pushToast('实验成果已提交，进入待评审状态', 'success')
  } catch (err) {
    ui.pushToast(err instanceof Error ? err.message : '提交失败', 'error')
  }
}

async function handleGrade(labId: number, score: number): Promise<void> {
  try {
    await workspace.gradeLab(labId, score)
    ui.pushToast(`验收评分成功：${score} 分`, 'success')
  } catch (err) {
    ui.pushToast(err instanceof Error ? err.message : '评分失败', 'error')
  }
}

async function handleCreateLab(): Promise<void> {
  try {
    await workspace.createLab(newLab.value)
    ui.pushToast('新实验任务已创建', 'success')
    newLab.value.title = ''
    newLab.value.description = ''
    showCreate.value = false
  } catch (err) {
    ui.pushToast(err instanceof Error ? err.message : '创建实验失败', 'error')
  }
}

const kanbanProps = computed(() => ({
  labs: visibleLabs.value,
  canGrade: auth.canGrade,
  onStatusChange: handleStatusChange,
  onOpenSubmit: handleOpenSubmit,
  onGradeLab: handleGrade,
}))
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-xs font-semibold text-slate-500">按课程筛选：</span>
        <select
          v-model="selectedCourseId"
          class="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="all">全部课程（{{ workspace.labs.length }} 项实验）</option>
          <option v-for="c in workspace.courses" :key="c.id" :value="c.id">
            {{ c.code }} {{ c.name }}
          </option>
        </select>
      </div>

      <button
        type="button"
        class="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        @click="showCreate = !showCreate"
      >
        {{ showCreate ? '收起表单' : '+ 新建实验任务' }}
      </button>
    </div>

    <form
      v-if="showCreate"
      class="grid grid-cols-1 gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 md:grid-cols-4 dark:border-indigo-900 dark:bg-indigo-950/30"
      @submit.prevent="handleCreateLab"
    >
      <select
        v-model.number="newLab.courseId"
        class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
      >
        <option v-for="c in workspace.courses" :key="c.id" :value="c.id">{{ c.code }} {{ c.name }}</option>
      </select>
      <input
        v-model="newLab.title"
        required
        placeholder="实验任务标题"
        class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs md:col-span-2 dark:border-slate-700 dark:bg-slate-900"
      />
      <select
        v-model="newLab.priority"
        class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
      >
        <option value="high">高优先级</option>
        <option value="medium">中优先级</option>
        <option value="low">低优先级</option>
      </select>
      <input
        v-model="newLab.description"
        placeholder="实验要求简述"
        class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs md:col-span-2 dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        v-model="newLab.dueDate"
        type="date"
        class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
      />
      <button type="submit" class="rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700">
        创建实验
      </button>
    </form>

    <!-- 嵌入 React 19 实验任务协作看板微组件 -->
    <ReactMicroHost
      :component="ReactKanbanBoard"
      :component-props="kanbanProps"
      micro-name="ReactKanbanBoard"
    />

    <!-- Vue 3 实验提交弹窗（含 DOMPurify XSS 防护预览） -->
    <LabSubmitModal
      :lab="activeLab"
      :visible="modalVisible"
      @close="modalVisible = false"
      @submit="handleLabSubmit"
    />
  </div>
</template>
