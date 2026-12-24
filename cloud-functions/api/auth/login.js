import { getState, issueToken, json } from '../_db.js'

export async function onRequestPost({ request }) {
  const { username, password } = await request.json().catch(() => ({}))
  const state = getState()
  const found = state.users.find((u) => u.username === String(username || '').trim() && u.password === password)
  if (!found) {
    return json({ error: '用户名或密码错误（演示账号：student / ta / teacher，密码 123456）' }, 401)
  }
  const { password: _, ...user } = found
  return json({ token: issueToken(user), user })
}
