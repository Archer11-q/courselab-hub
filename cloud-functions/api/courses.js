import { addActivity, getAuthUser, getState, json } from './_db.js'

export function onRequestGet({ request }) {
  if (!getAuthUser(request)) return json({ error: '未登录' }, 401)
  const state = getState()
  const courses = state.courses.map((c) => {
    const cLabs = state.labs.filter((l) => l.courseId === c.id)
    const done = cLabs.filter((l) => l.status === 'done').length
    return { ...c, progress: cLabs.length ? Math.round((done / cLabs.length) * 100) : 0 }
  })
  return json({ courses })
}

export async function onRequestPost({ request }) {
  const user = getAuthUser(request)
  if (!user) return json({ error: '未登录' }, 401)
  const body = await request.json().catch(() => ({}))
  if (!body.code || !body.name) return json({ error: '课程编号和名称不能为空' }, 400)
  const state = getState()
  const course = {
    id: state.nextCourseId++,
    code: String(body.code).trim().toUpperCase(),
    name: String(body.name).trim(),
    instructor: String(body.instructor || '待定教师').trim(),
    semester: String(body.semester || '2026-2027 第一学期').trim(),
    description: String(body.description || '暂无课程简介').trim(),
    credits: Number(body.credits || 3.0),
    color: String(body.color || '#4f46e5'),
    progress: 0,
    createdAt: new Date().toISOString().slice(0, 10),
  }
  state.courses.push(course)
  addActivity(user.displayName, '创建了新课程', `${course.code} ${course.name}`)
  return json({ course }, 201)
}
