import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ReactKanbanBoard } from '../react-components/ReactKanbanBoard'
import type { LabTask } from '../types'

const mockLabs: LabTask[] = [
  {
    id: 1,
    courseId: 1,
    courseCode: 'SE3306',
    title: '实验五：Vitest 测试',
    description: '编写组件测试',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-12-10',
    score: null,
    maxScore: 100,
    repoUrl: '',
    submissionNotes: '',
    submittedAt: null,
    updatedAt: '2026-12-09',
  },
  {
    id: 2,
    courseId: 1,
    courseCode: 'SE3306',
    title: '实验六：性能优化',
    description: '虚拟滚动与安全',
    status: 'review',
    priority: 'low',
    dueDate: '2026-12-20',
    score: null,
    maxScore: 100,
    repoUrl: '',
    submissionNotes: '',
    submittedAt: null,
    updatedAt: '2026-12-18',
  },
]

describe('ReactKanbanBoard.tsx', () => {
  it('filters by priority, supports custom grading, and triggers status advance & submit callbacks', () => {
    const onStatusChange = vi.fn()
    const onOpenSubmit = vi.fn()
    const onGradeLab = vi.fn()

    render(
      <ReactKanbanBoard
        labs={mockLabs}
        canGrade={true}
        onStatusChange={onStatusChange}
        onOpenSubmit={onOpenSubmit}
        onGradeLab={onGradeLab}
      />,
    )

    expect(screen.getByText('实验五：Vitest 测试')).toBeInTheDocument()
    expect(screen.getByText('实验六：性能优化')).toBeInTheDocument()

    // 验证教师/助教自定义 0-100 评分
    fireEvent.change(screen.getByLabelText('评分-2'), { target: { value: '88' } })
    fireEvent.click(screen.getByRole('button', { name: '验收评分' }))
    expect(onGradeLab).toHaveBeenCalledWith(2, 88)

    fireEvent.click(screen.getByRole('button', { name: '高优先级' }))
    expect(screen.getByText('实验五：Vitest 测试')).toBeInTheDocument()
    expect(screen.queryByText('实验六：性能优化')).not.toBeInTheDocument()

    fireEvent.click(screen.getByText('推进至「开发中」'))
    expect(onStatusChange).toHaveBeenCalledWith(1, 'in_progress')

    fireEvent.click(screen.getByText('提交/详情'))
    expect(onOpenSubmit).toHaveBeenCalledWith(mockLabs[0])
  })
})
