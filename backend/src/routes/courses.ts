import { Router } from 'express'
import type { DatabaseSync } from 'node:sqlite'
import { createAuthMiddleware, requireRole, type AuthenticatedRequest } from '../middleware/auth.js'
import type { Course } from '../types/models.js'

export function createCoursesRouter(db: DatabaseSync): Router {
  const router = Router()
  const requireAuth = createAuthMiddleware(db)

  router.get('/', requireAuth, (_req, res) => {
    const rows = db
      .prepare(`
        SELECT
          c.id, c.code, c.name, c.instructor, c.semester, c.description, c.credits, c.color, c.created_at,
          COUNT(l.id) AS total_labs,
          SUM(CASE WHEN l.status = 'done' THEN 1 ELSE 0 END) AS done_labs
        FROM courses c
        LEFT JOIN labs l ON l.course_id = c.id
        GROUP BY c.id
        ORDER BY c.id ASC
      `)
      .all() as Array<{
      id: number
      code: string
      name: string
      instructor: string
      semester: string
      description: string
      credits: number
      color: string
      created_at: string
      total_labs: number
      done_labs: number | null
    }>

    const courses: Course[] = rows.map((r) => {
      const done = r.done_labs ?? 0
      const progress = r.total_labs > 0 ? Math.round((done / r.total_labs) * 100) : 0
      return {
        id: r.id,
        code: r.code,
        name: r.name,
        instructor: r.instructor,
        semester: r.semester,
        description: r.description,
        credits: r.credits,
        color: r.color,
        progress,
        createdAt: r.created_at,
      }
    })

    res.json({ courses })
  })

  router.post('/', requireAuth, requireRole('teacher', 'ta', 'student'), (req: AuthenticatedRequest, res) => {
    const { code, name, instructor, semester, description, credits, color } = req.body as Partial<Course>
    if (!code?.trim() || !name?.trim()) {
      res.status(400).json({ error: '课程编号和课程名称不能为空' })
      return
    }

    try {
      const result = db
        .prepare(`
          INSERT INTO courses (code, name, instructor, semester, description, credits, color)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
          code.trim().toUpperCase(),
          name.trim(),
          instructor?.trim() || '待定教师',
          semester?.trim() || '2026-2027 第一学期',
          description?.trim() || '暂无课程简介',
          typeof credits === 'number' ? credits : 3.0,
          color?.trim() || '#4f46e5',
        )

      const id = Number(result.lastInsertRowid)
      db.prepare('INSERT INTO activities (actor_name, action, target_title) VALUES (?, ?, ?)').run(
        req.user?.displayName ?? '系统用户',
        '创建了新课程',
        `${code.trim().toUpperCase()} ${name.trim()}`,
      )

      const created = db.prepare('SELECT * FROM courses WHERE id = ?').get(id) as Record<string, unknown>
      res.status(201).json({
        course: {
          id: created.id,
          code: created.code,
          name: created.name,
          instructor: created.instructor,
          semester: created.semester,
          description: created.description,
          credits: created.credits,
          color: created.color,
          progress: 0,
          createdAt: created.created_at,
        },
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : '创建课程失败'
      if (message.includes('UNIQUE')) {
        res.status(409).json({ error: `课程编号 ${code.trim().toUpperCase()} 已存在` })
        return
      }
      res.status(500).json({ error: message })
    }
  })

  router.delete('/:id', requireAuth, requireRole('teacher', 'ta'), (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id)
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: '无效的课程 ID' })
      return
    }
    const existing = db.prepare('SELECT name FROM courses WHERE id = ?').get(id) as { name: string } | undefined
    if (!existing) {
      res.status(404).json({ error: '课程不存在' })
      return
    }
    db.prepare('DELETE FROM courses WHERE id = ?').run(id)
    db.prepare('INSERT INTO activities (actor_name, action, target_title) VALUES (?, ?, ?)').run(
      req.user?.displayName ?? '管理员',
      '移除了课程',
      existing.name,
    )
    res.json({ deleted: true, id })
  })

  return router
}
