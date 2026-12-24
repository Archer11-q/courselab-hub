<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useWorkspaceStore } from '../stores/workspace'
import { useUiStore } from '../stores/ui'
import StatCard from '../components/StatCard.vue'
import ReactMicroHost from '../bridge/ReactMicroHost.vue'
import { ReactAnalyticsDashboard } from '../react-components/ReactAnalyticsDashboard'

const workspace = useWorkspaceStore()
const ui = useUiStore()
const router = useRouter()

const selectedCourseId = ref<number | null>(null)

const filteredLabs = computed(() => {
  if (!selectedCourseId.value) return workspace.labs.slice(0, 6)
  return workspace.labs.filter((l) => l.courseId === selectedCourseId.value)
})

function handleCourseSelect(courseId: number | null, courseName?: string): void {
  selectedCourseId.value = courseId
  if (courseId) {
    ui.pushToast(`React 图表已同步筛选 Vue 列表：${courseName ?? `课程 #${courseId}`}`, 'info')
  }
}

const analyticsProps = computed(() => ({
  analytics: workspace.analytics,
  selectedCourseId: selectedCourseId.value,
  onSelectCourse: handleCourseSelect,
}))
</script>

<template>
  <div class="space-y-6">
    <!-- 顶部 4 个 Vue 3 指标卡片 -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="在修专业课程"
        :value="workspace.analytics?.totalCourses ?? 0"
        hint="2026-2027 第一学期"
        accent="indigo"
      />
      <StatCard
        label="已完成实验 / 总数"
        :value="`${workspace.analytics?.completedLabs ?? 0} / ${workspace.analytics?.totalLabs ?? 0}`"
        hint="SQLite 实时聚合统计"
        accent="emerald"
      />
      <StatCard
        label="已批改平均成绩"
        :value="workspace.analytics?.averageScore ? `${workspace.analytics.averageScore} 分` : '暂无'"
        hint="含实验二～实验六成绩"
        accent="amber"
      />
      <StatCard
        label="共享代码片段"
        :value="workspace.analytics?.totalSnippets ?? 0"
        hint="支持跨框架协作检索"
        accent="sky"
      />
    </div>

    <!-- 中间核心区：Vue 3 中嵌入 React 19 数据可视化微组件 -->
    <ReactMicroHost
      :component="ReactAnalyticsDashboard"
      :component-props="analyticsProps"
      micro-name="ReactAnalyticsDashboard"
    />

    <!-- 下方双栏：联动过滤的 Vue 实验清单 + 最近协作动态 -->
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-7">
        <div class="mb-4 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-bold text-slate-900 dark:text-white">
              {{ selectedCourseId ? '已按 React 图表筛选的实验任务' : '近期重点实验任务' }}
            </h3>
            <span class="micro-badge-vue">Vue 3 宿主列表</span>
          </div>
          <button
            type="button"
            class="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            @click="router.push('/labs')"
          >
            进入看板视图 →
          </button>
        </div>

        <div class="divide-y divide-slate-100 dark:divide-slate-800">
          <div
            v-for="lab in filteredLabs"
            :key="lab.id"
            class="flex items-center justify-between gap-3 py-3 text-xs"
          >
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                  {{ lab.courseCode }}
                </span>
                <span class="truncate font-semibold text-slate-800 dark:text-slate-100">{{ lab.title }}</span>
              </div>
              <p class="mt-0.5 truncate text-slate-500">{{ lab.description }}</p>
            </div>
            <div class="shrink-0 text-right">
              <span
                class="inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold"
                :class="{
                  'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300': lab.status === 'done',
                  'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300': lab.status === 'review',
                  'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300': lab.status === 'in_progress',
                  'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300': lab.status === 'todo',
                }"
              >
                {{ lab.status }}
              </span>
              <div class="mt-1 text-[10px] text-slate-400">截止 {{ lab.dueDate }}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-5">
        <div class="mb-4 flex items-center justify-between">
          <h3 class="text-sm font-bold text-slate-900 dark:text-white">团队最近协作动态</h3>
          <span class="text-[11px] text-slate-400">SQLite Activity Log</span>
        </div>

        <ul class="space-y-3">
          <li
            v-for="act in workspace.analytics?.recentActivities ?? []"
            :key="act.id"
            class="flex items-start gap-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60"
          >
            <span class="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
            <div>
              <span class="font-semibold text-slate-800 dark:text-slate-100">{{ act.actorName }}</span>
              <span class="mx-1 text-slate-500">{{ act.action }}</span>
              <span class="font-medium text-indigo-600 dark:text-indigo-400">{{ act.targetTitle }}</span>
              <div class="mt-1 text-[10px] text-slate-400">{{ act.createdAt }}</div>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
