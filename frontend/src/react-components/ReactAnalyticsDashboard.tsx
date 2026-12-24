import React, { useSyncExternalStore } from 'react'
import type { AnalyticsOverview } from '../types'
import { crossFrameworkBus } from '../bridge/crossFrameworkBus'

export interface ReactAnalyticsDashboardProps {
  analytics: AnalyticsOverview | null
  selectedCourseId?: number | null
  onSelectCourse?: (courseId: number | null, courseName?: string) => void
}

export const ReactAnalyticsDashboard: React.FC<ReactAnalyticsDashboardProps> = ({
  analytics,
  selectedCourseId = null,
  onSelectCourse,
}) => {
  const busSnapshot = useSyncExternalStore(crossFrameworkBus.subscribe, crossFrameworkBus.getSnapshot)
  const isDark = busSnapshot.theme === 'dark'

  if (!analytics) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
        正在加载 React 19 数据可视化微组件...
      </div>
    )
  }

  const total = Math.max(analytics.totalLabs, 1)
  const completionRate = Math.round((analytics.completedLabs / total) * 100)
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (completionRate / 100) * circumference

  const handleSelect = (courseId: number | null, name?: string) => {
    const nextId = selectedCourseId === courseId ? null : courseId
    crossFrameworkBus.setSelectedCourse(
      nextId,
      'React -> Vue',
      nextId ? `图表点击筛选课程：${name}` : '清除图表课程筛选',
    )
    onSelectCourse?.(nextId, name)
  }

  return (
    <div
      data-testid="react-analytics-dashboard"
      className={`rounded-2xl border p-6 shadow-sm transition-colors ${
        isDark ? 'border-slate-800 bg-slate-900 text-slate-100' : 'border-slate-200 bg-white text-slate-900'
      }`}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold">实验进度与课程完成度分析</h3>
            <span className="micro-badge-react">⚛ React 19 微组件</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            点击任意课程柱状条，可通过跨框架总线反向筛选 Vue 3 实验任务列表
          </p>
        </div>
        {selectedCourseId !== null && (
          <button
            type="button"
            onClick={() => handleSelect(null)}
            className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
          >
            重置筛选
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 左侧：总体完成率环形图 */}
        <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50/80 p-5 dark:bg-slate-800/50 lg:col-span-4">
          <div className="relative flex items-center justify-center">
            <svg width="136" height="136" viewBox="0 0 136 136" aria-label="总体实验完成率环形图">
              <circle
                cx="68"
                cy="68"
                r={radius}
                fill="none"
                stroke={isDark ? '#1e293b' : '#e2e8f0'}
                strokeWidth="12"
              />
              <circle
                cx="68"
                cy="68"
                r={radius}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transform="rotate(-90 68 68)"
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
            </svg>
            <div className="absolute text-center">
              <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{completionRate}%</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">总完成率</div>
            </div>
          </div>

          <div className="mt-4 grid w-full grid-cols-2 gap-2 text-center text-xs">
            <div className="rounded-lg bg-white p-2 shadow-xs dark:bg-slate-900">
              <div className="font-semibold text-emerald-600 dark:text-emerald-400">{analytics.completedLabs}</div>
              <div className="text-slate-500">已完成</div>
            </div>
            <div className="rounded-lg bg-white p-2 shadow-xs dark:bg-slate-900">
              <div className="font-semibold text-amber-600 dark:text-amber-400">{analytics.reviewLabs}</div>
              <div className="text-slate-500">待评审</div>
            </div>
            <div className="rounded-lg bg-white p-2 shadow-xs dark:bg-slate-900">
              <div className="font-semibold text-sky-600 dark:text-sky-400">{analytics.inProgressLabs}</div>
              <div className="text-slate-500">进行中</div>
            </div>
            <div className="rounded-lg bg-white p-2 shadow-xs dark:bg-slate-900">
              <div className="font-semibold text-slate-600 dark:text-slate-300">{analytics.todoLabs}</div>
              <div className="text-slate-500">待开始</div>
            </div>
          </div>
        </div>

        {/* 右侧：分课程完成度交互条形图 */}
        <div className="flex flex-col justify-center space-y-3.5 lg:col-span-8">
          {analytics.courseBreakdown.map((item) => {
            const active = selectedCourseId === item.courseId
            return (
              <button
                key={item.courseId}
                type="button"
                onClick={() => handleSelect(item.courseId, item.name)}
                className={`group w-full rounded-xl border p-3.5 text-left transition-all ${
                  active
                    ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:bg-indigo-950/40'
                    : 'border-slate-200/80 hover:border-indigo-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="mb-2 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 font-medium">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-mono text-slate-500 dark:text-slate-400">{item.code}</span>
                    <span>{item.name}</span>
                  </div>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {item.done}/{item.total} 实验（{item.progress}%）
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(item.progress, 4)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
