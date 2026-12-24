import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ToastBanner from '../components/ToastBanner.vue'

describe('ToastBanner.vue', () => {
  it('renders global error bar and toast messages with dismiss events', async () => {
    const wrapper = mount(ToastBanner, {
      props: {
        globalError: '模拟运行时错误',
        toasts: [{ id: 1, type: 'success', message: '保存成功' }],
      },
    })

    expect(wrapper.text()).toContain('模拟运行时错误')
    expect(wrapper.text()).toContain('保存成功')

    await wrapper.find('[role="alert"] button').trigger('click')
    expect(wrapper.emitted('clear-error')).toHaveLength(1)
  })
})
