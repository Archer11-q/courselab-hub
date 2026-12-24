<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
import { useWorkspaceStore } from './stores/workspace'
import { useUiStore } from './stores/ui'
import SidebarNav from './components/SidebarNav.vue'
import TopHeader from './components/TopHeader.vue'
import ToastBanner from './components/ToastBanner.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const workspace = useWorkspaceStore()
const ui = useUiStore()

const isLoginPage = computed(() => route.path === '/login')
const pageTitle = computed(() => (route.meta.title as string) || '智课协作 · CourseLab Hub')

async function loadWorkspace(): Promise<void> {
  if (!auth.isAuthenticated) return
  try {
    await auth.fetchCurrentUser()
    await workspace.refreshAll()
  } catch (err) {
    ui.pushToast(err instanceof Error ? err.message : '加载工作台数据失败', 'error')
  }
}

onMounted(() => {
  ui.applyTheme(ui.theme)
  loadWorkspace()
})

watch(
  () => auth.isAuthenticated,
  (loggedIn) => {
    if (loggedIn) {
      loadWorkspace()
    }
  },
)

function handleLogout(): void {
  auth.logout()
  ui.pushToast('已安全退出登录', 'info')
  router.push('/login')
}
</script>

<template>
  <ToastBanner
    :toasts="ui.toasts"
    :global-error="ui.globalError"
    @dismiss="ui.dismissToast"
    @clear-error="ui.setGlobalError(null)"
  />

  <RouterView v-if="isLoginPage" />

  <div v-else class="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    <SidebarNav />
    <div class="flex min-w-0 flex-1 flex-col">
      <TopHeader
        :title="pageTitle"
        :user="auth.user"
        :theme="ui.theme"
        :loading="workspace.loading"
        @toggle-theme="ui.toggleTheme"
        @refresh="loadWorkspace"
        @logout="handleLogout"
      />
      <main class="flex-1 overflow-y-auto p-6">
        <div class="mx-auto max-w-7xl">
          <RouterView />
        </div>
      </main>
    </div>
  </div>
</template>
