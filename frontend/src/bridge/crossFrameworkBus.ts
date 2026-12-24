import type { CrossFrameworkEvent } from '../types'

type Listener = () => void

interface SharedSnapshot {
  theme: 'light' | 'dark'
  selectedCourseId: number | null
  events: CrossFrameworkEvent[]
}

/**
 * 跨框架状态与事件总线（Vue 3 Pinia <-> React 19 useSyncExternalStore）
 * 采用不可变快照 + 订阅发布模式，确保 Vue 宿主与 React 微组件之间无耦合双向同步。
 */
class CrossFrameworkBus {
  private state: SharedSnapshot = {
    theme: 'light',
    selectedCourseId: null,
    events: [],
  }

  private listeners = new Set<Listener>()

  getSnapshot = (): SharedSnapshot => this.state

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener()
    }
  }

  recordEvent(direction: CrossFrameworkEvent['direction'], channel: string, payloadSummary: string): void {
    const nextEvent: CrossFrameworkEvent = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      direction,
      channel,
      payloadSummary,
    }
    this.state = {
      ...this.state,
      events: [nextEvent, ...this.state.events].slice(0, 30),
    }
    this.notify()
  }

  setTheme(theme: 'light' | 'dark', source: 'Vue -> React' | 'React -> Vue' = 'Vue -> React'): void {
    if (this.state.theme === theme) return
    this.state = { ...this.state, theme }
    this.recordEvent(source, 'theme:change', `主题切换为 ${theme === 'dark' ? '深色模式' : '浅色模式'}`)
  }

  setSelectedCourse(
    courseId: number | null,
    source: 'Vue -> React' | 'React -> Vue' = 'Vue -> React',
    label?: string,
  ): void {
    this.state = { ...this.state, selectedCourseId: courseId }
    this.recordEvent(source, 'course:filter', label ?? (courseId ? `筛选课程 #${courseId}` : '查看全部课程'))
  }

  reset(): void {
    this.state = {
      theme: 'light',
      selectedCourseId: null,
      events: [],
    }
    this.notify()
  }
}

export const crossFrameworkBus = new CrossFrameworkBus()
