import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import StatCard from '../components/StatCard.vue'

describe('StatCard.vue', () => {
  it('renders label, value, and hint text', () => {
    const wrapper = mount(StatCard, {
      props: {
        label: '在修专业课程',
        value: 4,
        hint: '2026-2027 第一学期',
        accent: 'indigo',
      },
    })
    expect(wrapper.text()).toContain('在修专业课程')
    expect(wrapper.text()).toContain('4')
    expect(wrapper.text()).toContain('2026-2027 第一学期')
  })
})
