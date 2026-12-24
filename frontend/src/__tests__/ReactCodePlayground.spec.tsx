import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ReactCodePlayground } from '../react-components/ReactCodePlayground'
import type { CodeSnippet, Course } from '../types'

const courses: Course[] = [
  {
    id: 1,
    code: 'SE3306',
    name: 'Web前端框架技术',
    instructor: '陈明远',
    semester: '2026-2027 第一学期',
    description: '课程描述',
    credits: 3.5,
    progress: 80,
    color: '#4f46e5',
    createdAt: '2026-10-01',
  },
]

const snippets: CodeSnippet[] = [
  {
    id: 1,
    courseId: 1,
    courseName: 'Web前端框架技术',
    title: 'Vue 3 挂载 React 19 桥接',
    language: 'typescript',
    tags: ['Vue 3', 'React 19'],
    code: 'createRoot(el).render(node)',
    authorName: '测试作者',
    likes: 10,
    createdAt: '2026-12-01',
  },
]

describe('ReactCodePlayground.tsx', () => {
  it('filters snippets by search and invokes like callback', () => {
    const onLike = vi.fn()
    const onCreate = vi.fn()

    render(<ReactCodePlayground snippets={snippets} courses={courses} onLike={onLike} onCreate={onCreate} />)

    expect(screen.getByText('Vue 3 挂载 React 19 桥接')).toBeInTheDocument()
    fireEvent.click(screen.getByText('♥ 10'))
    expect(onLike).toHaveBeenCalledWith(1)

    fireEvent.change(screen.getByPlaceholderText(/搜索标题/), { target: { value: '不存在的关键字' } })
    expect(screen.queryByText('Vue 3 挂载 React 19 桥接')).not.toBeInTheDocument()
  })
})
