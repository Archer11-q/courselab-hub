import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import React from 'react'
import ReactMicroHost from '../bridge/ReactMicroHost.vue'

const DummyReactWidget: React.FC<{ message: string }> = ({ message }) =>
  React.createElement('div', { 'data-testid': 'dummy-react' }, `React 渲染：${message}`)

describe('ReactMicroHost.vue (Vue 3 -> React 19 Bridge)', () => {
  it('mounts a React 19 component inside Vue 3 and updates props reactively', async () => {
    const wrapper = mount(ReactMicroHost, {
      props: {
        component: DummyReactWidget,
        componentProps: { message: '初始消息' },
        microName: 'DummyReactWidget',
      },
      attachTo: document.body,
    })

    await new Promise((r) => setTimeout(r, 30))
    expect(wrapper.element.textContent).toContain('React 渲染：初始消息')

    await wrapper.setProps({ componentProps: { message: '同步更新' } })
    await new Promise((r) => setTimeout(r, 30))
    expect(wrapper.element.textContent).toContain('React 渲染：同步更新')

    wrapper.unmount()
  })
})
