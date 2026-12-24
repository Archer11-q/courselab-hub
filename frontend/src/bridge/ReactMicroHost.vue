<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import React, { Component, createElement, type ErrorInfo, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { crossFrameworkBus } from './crossFrameworkBus'

interface ErrorBoundaryState {
  hasError: boolean
  message: string
}

class MicroErrorBoundary extends Component<{ children?: ReactNode; name: string }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'React 微组件渲染异常' }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    crossFrameworkBus.recordEvent('React -> Vue', 'micro:error', `${this.props.name}: ${error.message}`)
    console.error(`[ReactMicroHost:${this.props.name}]`, error, info)
  }

  render() {
    if (this.state.hasError) {
      return createElement(
        'div',
        {
          className:
            'rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300',
        },
        `微组件 ${this.props.name} 已被错误边界隔离：${this.state.message}`,
      )
    }
    return this.props.children
  }
}

const props = defineProps<{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.ComponentType<any>
  componentProps?: Record<string, unknown>
  microName?: string
}>()

const hostRef = ref<HTMLDivElement | null>(null)
let reactRoot: Root | null = null

function renderReactTree(): void {
  if (!reactRoot) return
  const child = createElement(props.component, props.componentProps ?? {})
  const wrapped = createElement(MicroErrorBoundary, { name: props.microName ?? 'ReactMicro' }, child)
  reactRoot.render(wrapped)
}

onMounted(() => {
  if (!hostRef.value) return
  reactRoot = createRoot(hostRef.value)
  renderReactTree()
  crossFrameworkBus.recordEvent('Vue -> React', 'micro:mount', `挂载 React 19 微组件 <${props.microName ?? 'ReactMicro'} />`)
})

watch(
  () => [props.component, props.componentProps],
  () => {
    renderReactTree()
  },
  { deep: true },
)

onBeforeUnmount(() => {
  if (reactRoot) {
    reactRoot.unmount()
    reactRoot = null
    crossFrameworkBus.recordEvent('Vue -> React', 'micro:unmount', `卸载 React 19 微组件 <${props.microName ?? 'ReactMicro'} />`)
  }
})
</script>

<template>
  <div ref="hostRef" class="react-micro-host w-full" :data-micro-name="microName ?? 'ReactMicro'" />
</template>
