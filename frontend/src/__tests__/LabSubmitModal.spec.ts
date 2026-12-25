import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LabSubmitModal from '../components/LabSubmitModal.vue'
import type { LabTask } from '../types'

const sampleLab: LabTask = {
  id: 10,
  courseId: 1,
  courseCode: 'SE3306',
  title: '实验六：安全与工程化',
  description: '完成安全防御测试',
  status: 'in_progress',
  priority: 'high',
  dueDate: '2026-12-20',
  score: null,
  maxScore: 100,
  repoUrl: 'https://github.com/Archer11-q/lab6',
  submissionNotes: '**已完成** <img src=x onerror=alert(1)>',
  submittedAt: null,
  updatedAt: '2026-12-19',
}

describe('LabSubmitModal.vue', () => {
  it('sanitizes XSS payloads via DOMPurify and emits submit payload', async () => {
    const wrapper = mount(LabSubmitModal, {
      props: { lab: sampleLab, visible: true },
    })

    const preview = wrapper.find('[data-testid="sanitized-preview"]')
    expect(preview.html()).not.toContain('onerror')
    expect(preview.html()).not.toContain('<img')
    expect(preview.html()).toContain('<strong>已完成</strong>')

    await wrapper.find('form').trigger('submit.prevent')
    const emitted = wrapper.emitted('submit')
    expect(emitted).toHaveLength(1)
    expect(emitted?.[0]?.[0]).toMatchObject({ labId: 10, repoUrl: 'https://github.com/Archer11-q/lab6' })

    // 验证点击遮罩层与 ESC 键均可关闭弹窗
    await wrapper.find('[data-testid="modal-backdrop"]').trigger('click')
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(wrapper.emitted('close')).toHaveLength(2)
  })
})
