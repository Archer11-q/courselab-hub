import React, { useMemo, useState } from 'react'
import type { LabPriority, LabStatus, LabTask } from '../types'
import { crossFrameworkBus } from '../bridge/crossFrameworkBus'

export interface ReactKanbanBoardProps {
  labs: LabTask[]
  canGrade?: boolean
  onStatusChange: (labId: number, nextStatus: LabStatus) => void
  onOpenSubmit: (lab: LabTask) => void
  onGradeLab?: (labId: number, score: number) => void
}

const COLUMNS: Array<{ status: LabStatus; title: string; accent: string }> = [
  { status: 'todo', title: '待开始', accent: 'border-t-slate-400' },
  { status: 'in_progress', title: '开发中', accent: 'border-t-sky-500' },
  { status: 'review', title: '待评审', accent: 'border-t-amber-500' },
  { status: 'done', title: '已验收', accent: 'border-t-emerald-500' },
]

const PRIORITY_META: Record<LabPriority, { label: string; cls: string }> = {
  high: { label: '高优先级', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300' },
  medium: { label: '中优先级', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300' },
  low: { label: '低优先级', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
}

const NEXT_STATUS: Record<LabStatus, LabStatus | null> = {
  todo: 'in_progress',
  in_progress: 'review',
  review: 'done',
  done: null,
}

export const ReactKanbanBoard: React.FC<ReactKanbanBoardProps> = ({
  labs,
  canGrade = false,
  onStatusChange,
  onOpenSubmit,
  onGradeLab,
}) => {
  const [priorityFilter, setPriorityFilter] = useState<'all' | LabPriority>('all')
  const [gradeInputs, setGradeInputs] = useState<Record<number, string>>({})

  const handleGradeSubmit = (lab: LabTask) => {
    if (!onGradeLab) return
    const raw = gradeInputs[lab.id] ?? String(lab.score ?? 95)
    const parsed = Number(raw)
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) return
    crossFrameworkBus.recordEvent('React -> Vue', 'kanban:grade', `${lab.title} 评分 ${parsed} 分`)
    onGradeLab(lab.id, parsed)
  }

  const filteredLabs = useMemo(() => {
    if (priorityFilter === 'all') return labs
    return labs.filter((l) => l.priority === priorityFilter)
  }, [labs, priorityFilter])

  const handleAdvance = (lab: LabTask, nextStatus: LabStatus) => {
    crossFrameworkBus.recordEvent('React -> Vue', 'kanban:status', `${lab.title} -> ${nextStatus}`)
    onStatusChange(lab.id, nextStatus)
  }

  return (
    <div data-testid="react-kanban-board" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">实验任务协作看板</span>
          <span className="micro-badge-react">⚛ React 19 微组件</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-slate-500">优先级筛选：</span>
          {(['all', 'high', 'medium', 'low'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriorityFilter(p)}
              className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                priorityFilter === p
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {p === 'all' ? '全部' : PRIORITY_META[p].label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => {
          const items = filteredLabs.filter((l) => l.status === col.status)
          return (
            <div
              key={col.status}
              className={`flex flex-col rounded-xl border border-slate-200 border-t-4 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/70 ${col.accent}`}
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <h4 className="text-sm font-semibold">{col.title}</h4>
                <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {items.length}
                </span>
              </div>

              <div className="space-y-3">
                {items.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-xs text-slate-400 dark:border-slate-700">
                    暂无实验任务
                  </div>
                ) : (
                  items.map((lab) => {
                    const next = NEXT_STATUS[lab.status]
                    const pMeta = PRIORITY_META[lab.priority]
                    return (
                      <div
                        key={lab.id}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-950"
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                            {lab.courseCode ?? `课程 #${lab.courseId}`}
                          </span>
                          <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${pMeta.cls}`}>
                            {pMeta.label}
                          </span>
                        </div>

                        <h5 className="text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
                          {lab.title}
                        </h5>
                        <p className="mt-1.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                          {lab.description}
                        </p>

                        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                          <span>截止：{lab.dueDate}</span>
                          {lab.score !== null && (
                            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                              得分 {lab.score}/{lab.maxScore}
                            </span>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => {
                              crossFrameworkBus.recordEvent('React -> Vue', 'kanban:open-submit', lab.title)
                              onOpenSubmit(lab)
                            }}
                            className="rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                          >
                            提交/详情
                          </button>
                          {next && (
                            <button
                              type="button"
                              onClick={() => handleAdvance(lab, next)}
                              className="rounded-md bg-indigo-50 px-2.5 py-1 text-[11px] font-medium text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/70 dark:text-indigo-300"
                            >
                              推进至「{COLUMNS.find((c) => c.status === next)?.title}」
                            </button>
                          )}
                          {canGrade && lab.status === 'review' && onGradeLab && (
                            <div className="flex w-full items-center gap-1.5 pt-1">
                              <input
                                type="number"
                                min={0}
                                max={100}
                                aria-label={`评分-${lab.id}`}
                                value={gradeInputs[lab.id] ?? String(lab.score ?? 95)}
                                onChange={(e) =>
                                  setGradeInputs((prev) => ({ ...prev, [lab.id]: e.target.value }))
                                }
                                className="w-16 rounded-md border border-emerald-300 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-800 outline-none focus:border-emerald-500 dark:border-emerald-800 dark:bg-slate-900 dark:text-slate-100"
                              />
                              <button
                                type="button"
                                onClick={() => handleGradeSubmit(lab)}
                                className="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-700"
                              >
                                验收评分
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
