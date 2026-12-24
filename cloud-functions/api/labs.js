import { addActivity, getAuthUser, getState, json } from './_db.js'

function enrichLab(lab, courses) {
  const c = courses.find((item) => item.id === lab.courseId)
  return { ...lab, courseName: c?.name, courseCode: c?.code }
}

export function onRequestGet({ request }) {
  if (!getAuthUser(request)) return json({ error: '未登录' }, 401)
  const state = getState()
  return json({ labs: state.labs.map((l) => enrichLab(l, state.courses)) })
}

export async function onRequestPost({ request }) {
  const user = getAuthUser(request)
  if (!user) return json({ error: '未登录' }, 401)
  const body = await request.json().catch(() => ({}))
  if (!body.courseId || !body.title) return json({ error: '所属课程和实验标题不能为空' }, 400)
  const state = getState()
  const lab = {
    id: state.nextLabId++,
    courseId: Number(body.courseId),
    title: String(body.title).trim(),
    description: String(body.description || '按实验指导书完成代码实现。').trim(),
    status: 'todo',
    priority: body.priority || 'medium',
    dueDate: body.dueDate || '2027-01-19',
    score: null,
    maxScore: 100,
    repoUrl: '',
    submissionNotes: '',
    submittedAt: null,
    updatedAt: new Date().toISOString().slice(0, 10),
  }
  state.labs.push(lab)
  addActivity(user.displayName, '新建了实验任务', lab.title)
  return json({ lab: enrichLab(lab, state.courses) }, 201)
}
