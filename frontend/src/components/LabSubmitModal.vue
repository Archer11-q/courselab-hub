<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import DOMPurify from 'dompurify'
import type { LabTask } from '../types'

const props = defineProps<{
  lab: LabTask | null
  visible: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'submit', payload: { labId: number; repoUrl: string; submissionNotes: string }): void
}>()

const repoUrl = ref('')
const submissionNotes = ref('')

function handleKeydown(e: KeyboardEvent): void {
  if (e.key === 'Escape' && props.visible) {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})

watch(
  () => props.lab,
  (next) => {
    repoUrl.value = next?.repoUrl ?? ''
    submissionNotes.value = next?.submissionNotes ?? ''
  },
  { immediate: true },
)

// 将用户输入的提交说明进行轻量 HTML 渲染并通过 DOMPurify 防御 XSS 注入
const sanitizedPreview = computed(() => {
  const raw = submissionNotes.value
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`(.+?)`/g, '<code class="rounded bg-slate-200 px-1 dark:bg-slate-700">$1</code>')
    .replace(/\n/g, '<br />')

  return DOMPurify.sanitize(raw, {
    ALLOWED_TAGS: ['strong', 'em', 'code', 'br', 'p', 'a', 'ul', 'li'],
    ALLOWED_ATTR: ['href', 'class'],
  })
})

function handleSubmit(): void {
  if (!props.lab) return
  emit('submit', {
    labId: props.lab.id,
    repoUrl: repoUrl.value.trim(),
    submissionNotes: submissionNotes.value.trim(),
  })
}
</script>

<template>
  <div
    v-if="visible && lab"
    data-testid="modal-backdrop"
    class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    role="dialog"
    aria-modal="true"
    @click.self="emit('close')"
  >
    <div class="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
      <div class="flex items-start justify-between gap-4">
        <div>
          <span class="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            {{ lab.courseCode ?? `课程 #${lab.courseId}` }}
          </span>
          <h3 class="mt-1 text-lg font-bold text-slate-900 dark:text-white">{{ lab.title }}</h3>
        </div>
        <button
          type="button"
          class="rounded-lg px-2 py-1 text-sm text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          @click="emit('close')"
        >
          ✕
        </button>
      </div>

      <form class="mt-5 space-y-4" @submit.prevent="handleSubmit">
        <div>
          <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            GitHub 仓库 / 部署地址
          </label>
          <input
            v-model="repoUrl"
            type="url"
            required
            placeholder="https://github.com/your-name/repo"
            class="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div>
          <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            实验提交说明（支持 **加粗**、`代码`，已内置 DOMPurify XSS 安全净化）
          </label>
          <textarea
            v-model="submissionNotes"
            rows="4"
            placeholder="描述本次实验的核心实现、测试通过情况及部署地址..."
            class="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <div class="mb-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            DOMPurify 安全预览（自动过滤 &lt;script&gt; / onerror 等 XSS 载荷）
          </div>
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div data-testid="sanitized-preview" class="text-xs leading-relaxed text-slate-700 dark:text-slate-300" v-html="sanitizedPreview || '（暂无预览内容）'" />
        </div>

        <div class="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            class="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            @click="emit('close')"
          >
            取消
          </button>
          <button
            type="submit"
            class="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            提交实验至待评审
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
