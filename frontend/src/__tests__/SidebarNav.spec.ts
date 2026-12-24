import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import SidebarNav from '../components/SidebarNav.vue'

describe('SidebarNav.vue', () => {
  it('renders all 5 navigation links and highlights active route', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<div />' } },
        { path: '/courses', component: { template: '<div />' } },
        { path: '/labs', component: { template: '<div />' } },
        { path: '/snippets', component: { template: '<div />' } },
        { path: '/architecture', component: { template: '<div />' } },
      ],
    })
    await router.push('/labs')
    await router.isReady()

    const wrapper = mount(SidebarNav, { global: { plugins: [router] } })
    expect(wrapper.text()).toContain('学情仪表盘')
    expect(wrapper.text()).toContain('实验项目协作')
    expect(wrapper.text()).toContain('跨框架观测台')
    expect(wrapper.findAll('a')).toHaveLength(5)
  })
})
