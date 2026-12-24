<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useUiStore } from '../stores/ui'

const auth = useAuthStore()
const ui = useUiStore()
const router = useRouter()
const route = useRoute()

const username = ref('student')
const password = ref('123456')
const errorMsg = ref('')

const DEMO_ACCOUNTS = [
  { username: 'student', label: '学生身份登录', desc: '可查看课程、流转看板、提交实验、分享代码' },
  { username: 'ta', label: '助教身份登录', desc: '具备学生权限 + 实验评分验收权限' },
  { username: 'teacher', label: '教师身份登录', desc: '具备全部权限（含课程管理与评分验收）' },
]

async function handleLogin(user = username.value, pass = password.value): Promise<void> {
  errorMsg.value = ''
  try {
    await auth.login(user, pass)
    ui.pushToast(`欢迎回来，${auth.user?.displayName ?? user}`, 'success')
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
    await router.push(redirect)
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : '登录失败'
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4">
    <div class="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl md:grid-cols-12 dark:bg-slate-900">
      <div class="flex flex-col justify-between bg-gradient-to-br from-indigo-600 via-indigo-700 to-sky-600 p-8 text-white md:col-span-5">
        <div>
          <div class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
            SE3306 课程设计作品
          </div>
          <h1 class="mt-5 text-2xl font-bold tracking-tight">智课协作 · CourseLab Hub</h1>
          <p class="mt-3 text-sm leading-relaxed text-indigo-100">
            基于 Vue 3 + TypeScript 主应用与 React 19 跨框架微组件集成的智能课程与实验项目协作平台。
          </p>
        </div>

        <div class="mt-8 space-y-2.5 text-xs text-indigo-100">
          <div class="flex items-center gap-2">✓ Vue 3 宿主深度集成 React 19 微组件</div>
          <div class="flex items-center gap-2">✓ 前后端分离：Express + TS + SQLite</div>
          <div class="flex items-center gap-2">✓ 三层鉴权 + DOMPurify 安全防护</div>
          <div class="flex items-center gap-2">✓ Vitest 组件级单元测试覆盖率达标</div>
        </div>
      </div>

      <div class="p-8 md:col-span-7">
        <h2 class="text-xl font-bold text-slate-900 dark:text-white">账号登录</h2>
        <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
          支持学生、助教、教师三种角色权限体验（默认密码均为 <code class="font-mono">123456</code>）
        </p>

        <form class="mt-6 space-y-4" @submit.prevent="handleLogin()">
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">用户名</label>
            <input
              v-model="username"
              type="text"
              required
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <div>
            <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">密码</label>
            <input
              v-model="password"
              type="password"
              required
              class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <p v-if="errorMsg" class="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-600 dark:bg-rose-950/60 dark:text-rose-300">
            {{ errorMsg }}
          </p>

          <button
            type="submit"
            :disabled="auth.loading"
            class="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
          >
            {{ auth.loading ? '正在验证身份...' : '登录工作台' }}
          </button>
        </form>

        <div class="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div class="mb-2.5 text-xs font-semibold text-slate-500">一键快捷演示登录</div>
          <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <button
              v-for="acc in DEMO_ACCOUNTS"
              :key="acc.username"
              type="button"
              class="rounded-xl border border-slate-200 p-2.5 text-left transition-colors hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-700 dark:hover:bg-indigo-950/40"
              @click="handleLogin(acc.username, '123456')"
            >
              <div class="text-xs font-semibold text-slate-800 dark:text-slate-100">{{ acc.label }}</div>
              <div class="mt-0.5 text-[10px] text-slate-500">{{ acc.username }}</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
