import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ReactAnalyticsDashboard } from '../react-components/ReactAnalyticsDashboard'
import type { AnalyticsOverview } from '../types'

const mockAnalytics: AnalyticsOverview = {
  totalCourses: 2,
  totalLabs: 5,
  completedLabs: 3,
  inProgressLabs: 1,
  reviewLabs: 1,
  todoLabs: 0,
  averageScore: 95,
  totalSnippets: 4,
  courseBreakdown: [
    { courseId: 1, code: 'SE3306', name: 'Web前端框架技术', color: '#4f46e5', total: 4, done: 3, progress: 75 },
    { courseId: 2, code: 'CS3104', name: '软件工程', color: '#0891b2', total: 1, done: 0, progress: 0 },
  ],
  recentActivities: [],
}

describe('ReactAnalyticsDashboard.tsx', () => {
  it('renders completion rate and triggers cross-framework course filter callback', () => {
    const onSelectCourse = vi.fn()
    render(<ReactAnalyticsDashboard analytics={mockAnalytics} onSelectCourse={onSelectCourse} />)

    expect(screen.getByText('60%')).toBeInTheDocument()
    expect(screen.getByText('Web前端框架技术')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Web前端框架技术'))
    expect(onSelectCourse).toHaveBeenCalledWith(1, 'Web前端框架技术')
  })
})
