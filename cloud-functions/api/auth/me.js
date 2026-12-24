import { getAuthUser, json } from '../_db.js'

export function onRequestGet({ request }) {
  const user = getAuthUser(request)
  if (!user) return json({ error: '未登录或认证已失效' }, 401)
  return json({ user })
}
