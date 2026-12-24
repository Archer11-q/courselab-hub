import { getAuthUser, getState, json } from '../../_db.js'

export function onRequestPost({ request, params }) {
  if (!getAuthUser(request)) return json({ error: '未登录' }, 401)
  const id = Number(params.id)
  const state = getState()
  const snippet = state.snippets.find((s) => s.id === id)
  if (!snippet) return json({ error: '代码片段不存在' }, 404)
  snippet.likes += 1
  return json({ snippet })
}
