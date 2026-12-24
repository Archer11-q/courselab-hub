import { describe, it, expect, beforeEach } from 'vitest'
import { crossFrameworkBus } from '../bridge/crossFrameworkBus'

describe('crossFrameworkBus', () => {
  beforeEach(() => {
    crossFrameworkBus.reset()
  })

  it('syncs theme and course selection and notifies subscribers', () => {
    let calls = 0
    const unsub = crossFrameworkBus.subscribe(() => {
      calls += 1
    })

    crossFrameworkBus.setTheme('dark', 'Vue -> React')
    expect(crossFrameworkBus.getSnapshot().theme).toBe('dark')
    expect(calls).toBe(1)

    crossFrameworkBus.setSelectedCourse(2, 'React -> Vue', '筛选课程 #2')
    expect(crossFrameworkBus.getSnapshot().selectedCourseId).toBe(2)
    expect(crossFrameworkBus.getSnapshot().events).toHaveLength(2)

    unsub()
  })
})
