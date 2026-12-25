import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import CourseCard from '../components/CourseCard.vue'
import type { Course } from '../types'

const sampleCourse: Course = {
  id: 1,
  code: 'SE3306',
  name: 'Web前端框架技术与设计',
  instructor: '陈明远',
  semester: '2026-2027 第一学期',
  description: 'Vue 3 与 React 19 跨框架微组件集成实践',
  credits: 3.5,
  progress: 75,
  color: '#4f46e5',
  createdAt: '2026-10-01',
}

describe('CourseCard.vue', () => {
  it('renders course metadata, emits select, and conditionally emits delete when canDelete is true', async () => {
    const wrapper = mount(CourseCard, { props: { course: sampleCourse, canDelete: true } })
    expect(wrapper.text()).toContain('SE3306')
    expect(wrapper.text()).toContain('Web前端框架技术与设计')
    expect(wrapper.text()).toContain('75%')

    await wrapper.find('[data-testid="delete-course-btn"]').trigger('click')
    expect(wrapper.emitted('delete')?.[0]).toEqual([sampleCourse])

    const buttons = wrapper.findAll('button')
    await buttons[buttons.length - 1].trigger('click')
    expect(wrapper.emitted('select')?.[0]).toEqual([sampleCourse])
  })
})
