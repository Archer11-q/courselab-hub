<script setup lang="ts">
import type { Course } from '../types'

defineProps<{
  course: Course
  canDelete?: boolean
}>()

const emit = defineEmits<{
  (e: 'select', course: Course): void
  (e: 'delete', course: Course): void
}>()
</script>

<template>
  <article
    class="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
  >
    <div>
      <div class="flex items-center justify-between gap-2">
        <span
          class="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs font-semibold text-white"
          :style="{ backgroundColor: course.color }"
        >
          {{ course.code }}
        </span>
        <div class="flex items-center gap-2">
          <span class="text-xs text-slate-500 dark:text-slate-400">{{ course.credits }} 学分</span>
          <button
            v-if="canDelete"
            type="button"
            data-testid="delete-course-btn"
            class="rounded-md px-2 py-0.5 text-[11px] font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50"
            @click="emit('delete', course)"
          >
            删除
          </button>
        </div>
      </div>

      <h3 class="mt-3 text-base font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
        {{ course.name }}
      </h3>
      <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
        任课教师：{{ course.instructor }} · {{ course.semester }}
      </p>
      <p class="mt-2.5 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        {{ course.description }}
      </p>
    </div>

    <div class="mt-5">
      <div class="mb-1.5 flex items-center justify-between text-xs">
        <span class="text-slate-500 dark:text-slate-400">实验完成进度</span>
        <span class="font-semibold text-slate-800 dark:text-slate-200">{{ course.progress }}%</span>
      </div>
      <div class="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          class="h-full rounded-full transition-all duration-500"
          :style="{ width: `${course.progress}%`, backgroundColor: course.color }"
        />
      </div>

      <button
        type="button"
        class="mt-4 w-full rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-indigo-950/50"
        @click="emit('select', course)"
      >
        查看该课程实验任务 →
      </button>
    </div>
  </article>
</template>
