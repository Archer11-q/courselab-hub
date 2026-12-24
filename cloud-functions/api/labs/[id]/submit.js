import { addActivity, getAuthUser, getState, json } from '../../_db.js'

export async function onRequestPost({ request, params }) {
  const user = getAuthUser(request)
  if (!user) return json({ error: '未登录' }, 401)
  const id = Number(params.id)
  const { repoUrl, submissionNotes } = await request.json().catch(() => ({}))
  const state = getState()
  const lab = state.labs.find((l) => l.id === id)
  if (!lab) return json({ error: '实验任务不存在' }, 404)
  lab.repoUrl = String(repoUrl || '').trim()
  lab.submissionNotes = String(submissionNotes || '').trim()
  lab.status = 'review'
  lab.submittedAt = new Date().toISOString().slice(0, 19).replace('T', ' ')
  addActivity(user.displayName, '提交了实验成果', lab.title)
  return json({ lab })
}
