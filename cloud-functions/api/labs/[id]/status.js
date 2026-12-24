import { addActivity, getAuthUser, getState, json } from '../../_db.js'

export async function onRequestPatch({ request, params }) {
  const user = getAuthUser(request)
  if (!user) return json({ error: '未登录' }, 401)
  const id = Number(params.id)
  const { status } = await request.json().catch(() => ({}))
  const state = getState()
  const lab = state.labs.find((l) => l.id === id)
  if (!lab) return json({ error: '实验任务不存在' }, 404)
  lab.status = status
  lab.updatedAt = new Date().toISOString().slice(0, 10)
  addActivity(user.displayName, `将实验状态更新为 ${status}`, lab.title)
  return json({ lab })
}
