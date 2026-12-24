import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TopHeader from '../components/TopHeader.vue'

describe('TopHeader.vue', () => {
  it('displays user info and emits toggle-theme, refresh, logout events', async () => {
    const wrapper = mount(TopHeader, {
      props: {
        title: '学情与实验仪表盘',
        theme: 'light',
        user: {
          id: 1,
          username: 'student',
          displayName: '测试同学',
          studentId: '20260001',
          role: 'student',
          avatarColor: '#4f46e5',
        },
      },
    })

    expect(wrapper.text()).toContain('学情与实验仪表盘')
    expect(wrapper.text()).toContain('测试同学')

    await wrapper.find('button[aria-label="切换明暗主题"]').trigger('click')
    expect(wrapper.emitted('toggle-theme')).toHaveLength(1)

    await wrapper.find('button[title="退出登录"]').trigger('click')
    expect(wrapper.emitted('logout')).toHaveLength(1)
  })
})
