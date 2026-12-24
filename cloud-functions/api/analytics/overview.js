import { getAuthUser, getState, json } from '../_db.js'

export function onRequestGet({ request }) {
  if (!getAuthUser(request)) return json({ error: '未登录' }, 401)
  const state = getState()
  const completedLabs = state.labs.filter((l) => l.status === 'done').length
  const inProgressLabs = state.labs.filter((l) => l.status === 'in_progress').length
  const reviewLabs = state.labs.filter((l) => l.status === 'review').length
  const todoLabs = state.labs.filter((l) => l.status === 'todo').length
  const scored = state.labs.filter((l) => typeof l.score === 'number')
  const averageScore = scored.length
    ? Math.round((scored.reduce((acc, l) => acc + l.score, 0) / scored.length) * 10) / 10
    : 0

  const courseBreakdown = state.courses.map((c) => {
    const cLabs = state.labs.filter((l) => l.courseId === c.id)
    const done = cLabs.filter((l) => l.status === 'done').length
    return {
      courseId: c.id,
      code: c.code,
      name: c.name,
      color: c.color,
      total: cLabs.length,
      done,
      progress: cLabs.length ? Math.round((done / cLabs.length) * 100) : 0,
    }
  })

  return json({
    totalCourses: state.courses.length,
    totalLabs: state.labs.length,
    completedLabs,
    inProgressLabs,
    reviewLabs,
    todoLabs,
    averageScore,
    totalSnippets: state.snippets.length,
    courseBreakdown,
    recentActivities: state.activities.slice(0, 8),
  })
}
