import { addActivity, getAuthUser, getState, json } from '../../_db.js'

export async function onRequestPatch({ request, params }) {
  const user = getAuthUser(request)
  if (!user) return json({ error: '未登录' }, 401)
  if (user.role !== 'teacher' && user.role !== 'ta') return json({ error: '权限不足' }, 403)
  const id = Number(params.id)
  const { score } = await request.json().catch(() => ({}))
  const state = getState()
  const lab = state.labs.find((l) => l.id === id)
  if (!lab) return json({ error: '实验任务不存在' }, 404)
  lab.score = Number(score)
  lab.status = 'done'
  addActivity(user.displayName, `批改评分（${score} 分）`, lab.title)
  return json({ lab })
}
