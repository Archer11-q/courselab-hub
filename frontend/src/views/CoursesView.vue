<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useWorkspaceStore } from '../stores/workspace'
import { useUiStore } from '../stores/ui'
import CourseCard from '../components/CourseCard.vue'
import type { Course } from '../types'

const auth = useAuthStore()
const workspace = useWorkspaceStore()
const ui = useUiStore()
const router = useRouter()

const showCreate = ref(false)
const form = ref({
  code: '',
  name: '',
  instructor: '',
  semester: '2026-2027 第一学期',
  description: '',
  credits: 3.0,
  color: '#4f46e5',
})

function handleSelectCourse(course: Course): void {
  router.push({ path: '/labs', query: { courseId: String(course.id) } })
}

async function handleDeleteCourse(course: Course): Promise<void> {
  if (!window.confirm(`确认删除课程「${course.code} ${course.name}」及其关联实验与代码片段？`)) {
    return
  }
  try {
    await workspace.deleteCourse(course.id)
    ui.pushToast(`已删除课程 ${course.code} ${course.name}`, 'info')
  } catch (err) {
    ui.pushToast(err instanceof Error ? err.message : '删除课程失败', 'error')
  }
}

async function handleCreate(): Promise<void> {
  try {
    const created = await workspace.createCourse(form.value)
    ui.pushToast(`课程 ${created.code} ${created.name} 已写入数据库`, 'success')
    form.value = {
      code: '',
      name: '',
      instructor: '',
      semester: '2026-2027 第一学期',
      description: '',
      credits: 3.0,
      color: '#4f46e5',
    }
    showCreate.value = false
  } catch (err) {
    ui.pushToast(err instanceof Error ? err.message : '创建课程失败', 'error')
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-base font-bold text-slate-900 dark:text-white">计算机专业核心课程列表</h2>
        <p class="mt-0.5 text-xs text-slate-500">管理本学期课程大纲、学分与实验进度</p>
      </div>
      <button
        type="button"
        class="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        @click="showCreate = !showCreate"
      >
        {{ showCreate ? '收起新建表单' : '+ 新建课程' }}
      </button>
    </div>

    <form
      v-if="showCreate"
      class="grid grid-cols-1 gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 md:grid-cols-3 dark:border-indigo-900 dark:bg-indigo-950/30"
      @submit.prevent="handleCreate"
    >
      <input
        v-model="form.code"
        required
        placeholder="课程编号（如 CS4012）"
        class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        v-model="form.name"
        required
        placeholder="课程名称"
        class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        v-model="form.instructor"
        required
        placeholder="任课教师"
        class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
      />
      <input
        v-model="form.description"
        placeholder="课程简介"
        class="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs md:col-span-2 dark:border-slate-700 dark:bg-slate-900"
      />
      <div class="flex items-center gap-2">
        <input
          v-model.number="form.credits"
          type="number"
          step="0.5"
          min="1"
          max="6"
          class="w-24 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
        />
        <input v-model="form.color" type="color" class="h-9 w-12 cursor-pointer rounded-lg border-0 bg-transparent" />
        <button
          type="submit"
          class="flex-1 rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          保存课程
        </button>
      </div>
    </form>

    <div class="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      <CourseCard
        v-for="course in workspace.courses"
        :key="course.id"
        :course="course"
        :can-delete="auth.canGrade"
        @select="handleSelectCourse"
        @delete="handleDeleteCourse"
      />
    </div>
  </div>
</template>
