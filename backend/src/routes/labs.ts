import { Router } from 'express'
import type { DatabaseSync } from 'node:sqlite'
import { createAuthMiddleware, requireRole, type AuthenticatedRequest } from '../middleware/auth.js'
import type { LabPriority, LabStatus, LabTask } from '../types/models.js'

const VALID_STATUSES: LabStatus[] = ['todo', 'in_progress', 'review', 'done']
const VALID_PRIORITIES: LabPriority[] = ['low', 'medium', 'high']

function mapLabRow(r: Record<string, unknown>): LabTask {
  return {
    id: Number(r.id),
    courseId: Number(r.course_id),
    courseName: typeof r.course_name === 'string' ? r.course_name : undefined,
    courseCode: typeof r.course_code === 'string' ? r.course_code : undefined,
    title: String(r.title),
    description: String(r.description),
    status: r.status as LabStatus,
    priority: r.priority as LabPriority,
    dueDate: String(r.due_date),
    score: r.score === null || r.score === undefined ? null : Number(r.score),
    maxScore: Number(r.max_score),
    repoUrl: String(r.repo_url ?? ''),
    submissionNotes: String(r.submission_notes ?? ''),
    submittedAt: r.submitted_at ? String(r.submitted_at) : null,
    updatedAt: String(r.updated_at),
  }
}

export function createLabsRouter(db: DatabaseSync): Router {
  const router = Router()
  const requireAuth = createAuthMiddleware(db)

  router.get('/', requireAuth, (req, res) => {
    const courseId = req.query.courseId ? Number(req.query.courseId) : null
    const status = typeof req.query.status === 'string' ? req.query.status : null

    const clauses: string[] = []
    const params: Array<string | number> = []

    if (courseId && Number.isInteger(courseId)) {
      clauses.push('l.course_id = ?')
      params.push(courseId)
    }
    if (status && VALID_STATUSES.includes(status as LabStatus)) {
      clauses.push('l.status = ?')
      params.push(status)
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : ''
    const rows = db
      .prepare(`
        SELECT l.*, c.name AS course_name, c.code AS course_code
        FROM labs l
        JOIN courses c ON c.id = l.course_id
        ${where}
        ORDER BY l.due_date ASC, l.id DESC
      `)
      .all(...params) as Array<Record<string, unknown>>

    res.json({ labs: rows.map(mapLabRow) })
  })

  router.post('/', requireAuth, (req: AuthenticatedRequest, res) => {
    const { courseId, title, description, priority, dueDate, maxScore } = req.body as Partial<LabTask>
    if (!courseId || !title?.trim()) {
      res.status(400).json({ error: '所属课程和实验标题不能为空' })
      return
    }
    const safePriority: LabPriority = VALID_PRIORITIES.includes(priority as LabPriority) ? (priority as LabPriority) : 'medium'

    const result = db
      .prepare(`
        INSERT INTO labs (course_id, title, description, status, priority, due_date, max_score)
        VALUES (?, ?, ?, 'todo', ?, ?, ?)
      `)
      .run(
        Number(courseId),
        title.trim(),
        description?.trim() || '按实验指导书完成代码实现与文档提交。',
        safePriority,
        dueDate?.trim() || '2027-01-19',
        typeof maxScore === 'number' ? maxScore : 100,
      )

    const id = Number(result.lastInsertRowid)
    db.prepare('INSERT INTO activities (actor_name, action, target_title) VALUES (?, ?, ?)').run(
      req.user?.displayName ?? '用户',
      '新建了实验任务',
      title.trim(),
    )

    const row = db
      .prepare('SELECT l.*, c.name AS course_name, c.code AS course_code FROM labs l JOIN courses c ON c.id = l.course_id WHERE l.id = ?')
      .get(id) as Record<string, unknown>
    res.status(201).json({ lab: mapLabRow(row) })
  })

  router.patch('/:id/status', requireAuth, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id)
    const { status } = req.body as { status?: LabStatus }
    if (!Number.isInteger(id) || !status || !VALID_STATUSES.includes(status)) {
      res.status(400).json({ error: '无效的实验 ID 或目标状态' })
      return
    }

    const existing = db.prepare('SELECT title FROM labs WHERE id = ?').get(id) as { title: string } | undefined
    if (!existing) {
      res.status(404).json({ error: '实验任务不存在' })
      return
    }

    db.prepare("UPDATE labs SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id)
    db.prepare('INSERT INTO activities (actor_name, action, target_title) VALUES (?, ?, ?)').run(
      req.user?.displayName ?? '用户',
      `将实验状态更新为 ${status}`,
      existing.title,
    )

    const row = db
      .prepare('SELECT l.*, c.name AS course_name, c.code AS course_code FROM labs l JOIN courses c ON c.id = l.course_id WHERE l.id = ?')
      .get(id) as Record<string, unknown>
    res.json({ lab: mapLabRow(row) })
  })

  router.post('/:id/submit', requireAuth, (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id)
    const { repoUrl, submissionNotes } = req.body as { repoUrl?: string; submissionNotes?: string }
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: '无效的实验 ID' })
      return
    }

    const existing = db.prepare('SELECT title FROM labs WHERE id = ?').get(id) as { title: string } | undefined
    if (!existing) {
      res.status(404).json({ error: '实验任务不存在' })
      return
    }

    db.prepare(`
      UPDATE labs
      SET repo_url = ?, submission_notes = ?, status = 'review', submitted_at = datetime('now'), updated_at = datetime('now')
      WHERE id = ?
    `).run(repoUrl?.trim() ?? '', submissionNotes?.trim() ?? '', id)

    db.prepare('INSERT INTO activities (actor_name, action, target_title) VALUES (?, ?, ?)').run(
      req.user?.displayName ?? '学生',
      '提交了实验成果',
      existing.title,
    )

    const row = db
      .prepare('SELECT l.*, c.name AS course_name, c.code AS course_code FROM labs l JOIN courses c ON c.id = l.course_id WHERE l.id = ?')
      .get(id) as Record<string, unknown>
    res.json({ lab: mapLabRow(row) })
  })

  router.patch('/:id/grade', requireAuth, requireRole('teacher', 'ta'), (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id)
    const { score } = req.body as { score?: number }
    if (!Number.isInteger(id) || typeof score !== 'number' || score < 0 || score > 100) {
      res.status(400).json({ error: '请输入 0-100 之间的有效评分' })
      return
    }

    const existing = db.prepare('SELECT title FROM labs WHERE id = ?').get(id) as { title: string } | undefined
    if (!existing) {
      res.status(404).json({ error: '实验任务不存在' })
      return
    }

    db.prepare("UPDATE labs SET score = ?, status = 'done', updated_at = datetime('now') WHERE id = ?").run(score, id)
    db.prepare('INSERT INTO activities (actor_name, action, target_title) VALUES (?, ?, ?)').run(
      req.user?.displayName ?? '教师',
      `批改评分（${score} 分）`,
      existing.title,
    )

    const row = db
      .prepare('SELECT l.*, c.name AS course_name, c.code AS course_code FROM labs l JOIN courses c ON c.id = l.course_id WHERE l.id = ?')
      .get(id) as Record<string, unknown>
    res.json({ lab: mapLabRow(row) })
  })

  return router
}
