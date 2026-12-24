import { Router } from 'express'
import type { DatabaseSync } from 'node:sqlite'
import { createAuthMiddleware, type AuthenticatedRequest } from '../middleware/auth.js'
import type { CodeSnippet } from '../types/models.js'

const VALID_LANGS = ['typescript', 'vue', 'tsx', 'sql', 'css'] as const

function mapSnippetRow(r: Record<string, unknown>): CodeSnippet {
  let tags: string[] = []
  try {
    tags = JSON.parse(String(r.tags ?? '[]')) as string[]
  } catch {
    tags = []
  }
  return {
    id: Number(r.id),
    courseId: Number(r.course_id),
    courseName: typeof r.course_name === 'string' ? r.course_name : undefined,
    title: String(r.title),
    language: r.language as CodeSnippet['language'],
    tags,
    code: String(r.code),
    authorName: String(r.author_name),
    likes: Number(r.likes),
    createdAt: String(r.created_at),
  }
}

export function createSnippetsRouter(db: DatabaseSync): Router {
  const router = Router()
  const requireAuth = createAuthMiddleware(db)

  router.get('/', requireAuth, (_req, res) => {
    const rows = db
      .prepare(`
        SELECT s.*, c.name AS course_name
        FROM snippets s
        JOIN courses c ON c.id = s.course_id
        ORDER BY s.likes DESC, s.id DESC
      `)
      .all() as Array<Record<string, unknown>>

    res.json({ snippets: rows.map(mapSnippetRow) })
  })

  router.post('/', requireAuth, (req: AuthenticatedRequest, res) => {
    const { courseId, title, language, tags, code } = req.body as Partial<CodeSnippet>
    if (!courseId || !title?.trim() || !code?.trim()) {
      res.status(400).json({ error: '课程、标题和代码内容不能为空' })
      return
    }
    const safeLang = VALID_LANGS.includes(language as CodeSnippet['language'])
      ? (language as CodeSnippet['language'])
      : 'typescript'
    const safeTags = Array.isArray(tags) ? tags.map((t) => String(t).trim()).filter(Boolean) : []

    const result = db
      .prepare(`
        INSERT INTO snippets (course_id, title, language, tags, code, author_name, likes)
        VALUES (?, ?, ?, ?, ?, ?, 0)
      `)
      .run(Number(courseId), title.trim(), safeLang, JSON.stringify(safeTags), code, req.user?.displayName ?? '匿名同学')

    const id = Number(result.lastInsertRowid)
    db.prepare('INSERT INTO activities (actor_name, action, target_title) VALUES (?, ?, ?)').run(
      req.user?.displayName ?? '用户',
      '分享了代码片段',
      title.trim(),
    )

    const row = db
      .prepare('SELECT s.*, c.name AS course_name FROM snippets s JOIN courses c ON c.id = s.course_id WHERE s.id = ?')
      .get(id) as Record<string, unknown>
    res.status(201).json({ snippet: mapSnippetRow(row) })
  })

  router.post('/:id/like', requireAuth, (req, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: '无效的代码片段 ID' })
      return
    }
    const existing = db.prepare('SELECT id FROM snippets WHERE id = ?').get(id)
    if (!existing) {
      res.status(404).json({ error: '代码片段不存在' })
      return
    }
    db.prepare('UPDATE snippets SET likes = likes + 1 WHERE id = ?').run(id)
    const row = db
      .prepare('SELECT s.*, c.name AS course_name FROM snippets s JOIN courses c ON c.id = s.course_id WHERE s.id = ?')
      .get(id) as Record<string, unknown>
    res.json({ snippet: mapSnippetRow(row) })
  })

  return router
}
