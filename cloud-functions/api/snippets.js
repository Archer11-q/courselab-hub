import { addActivity, getAuthUser, getState, json } from './_db.js'

export function onRequestGet({ request }) {
  if (!getAuthUser(request)) return json({ error: '未登录' }, 401)
  const state = getState()
  const snippets = state.snippets.map((s) => ({
    ...s,
    courseName: state.courses.find((c) => c.id === s.courseId)?.name,
  }))
  return json({ snippets })
}

export async function onRequestPost({ request }) {
  const user = getAuthUser(request)
  if (!user) return json({ error: '未登录' }, 401)
  const body = await request.json().catch(() => ({}))
  if (!body.courseId || !body.title || !body.code) return json({ error: '字段不完整' }, 400)
  const state = getState()
  const snippet = {
    id: state.nextSnippetId++,
    courseId: Number(body.courseId),
    title: String(body.title).trim(),
    language: body.language || 'typescript',
    tags: Array.isArray(body.tags) ? body.tags : [],
    code: String(body.code),
    authorName: user.displayName,
    likes: 0,
    createdAt: new Date().toISOString().slice(0, 10),
  }
  state.snippets.unshift(snippet)
  addActivity(user.displayName, '分享了代码片段', snippet.title)
  return json({ snippet }, 201)
}
