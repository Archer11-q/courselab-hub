import { Router } from 'express'
import type { DatabaseSync } from 'node:sqlite'
import { createAuthMiddleware } from '../middleware/auth.js'
import type { AnalyticsOverview } from '../types/models.js'

export function createAnalyticsRouter(db: DatabaseSync): Router {
  const router = Router()
  const requireAuth = createAuthMiddleware(db)

  router.get('/overview', requireAuth, (_req, res) => {
    const courseCount = (db.prepare('SELECT COUNT(*) AS count FROM courses').get() as { count: number }).count
    const snippetCount = (db.prepare('SELECT COUNT(*) AS count FROM snippets').get() as { count: number }).count

    const statusRows = db
      .prepare('SELECT status, COUNT(*) AS count FROM labs GROUP BY status')
      .all() as Array<{ status: string; count: number }>

    const counts: Record<string, number> = { todo: 0, in_progress: 0, review: 0, done: 0 }
    for (const row of statusRows) {
      counts[row.status] = row.count
    }

    const totalLabs = counts.todo + counts.in_progress + counts.review + counts.done
    const avgRow = db.prepare('SELECT AVG(score) AS avg_score FROM labs WHERE score IS NOT NULL').get() as {
      avg_score: number | null
    }

    const breakdownRows = db
      .prepare(`
        SELECT
          c.id AS course_id,
          c.code,
          c.name,
          c.color,
          COUNT(l.id) AS total,
          SUM(CASE WHEN l.status = 'done' THEN 1 ELSE 0 END) AS done
        FROM courses c
        LEFT JOIN labs l ON l.course_id = c.id
        GROUP BY c.id
        ORDER BY c.id ASC
      `)
      .all() as Array<{
      course_id: number
      code: string
      name: string
      color: string
      total: number
      done: number | null
    }>

    const activityRows = db
      .prepare('SELECT id, actor_name, action, target_title, created_at FROM activities ORDER BY id DESC LIMIT 8')
      .all() as Array<{
      id: number
      actor_name: string
      action: string
      target_title: string
      created_at: string
    }>

    const overview: AnalyticsOverview = {
      totalCourses: courseCount,
      totalLabs,
      completedLabs: counts.done,
      inProgressLabs: counts.in_progress,
      reviewLabs: counts.review,
      todoLabs: counts.todo,
      averageScore: avgRow.avg_score ? Math.round(avgRow.avg_score * 10) / 10 : 0,
      totalSnippets: snippetCount,
      courseBreakdown: breakdownRows.map((r) => {
        const done = r.done ?? 0
        return {
          courseId: r.course_id,
          code: r.code,
          name: r.name,
          color: r.color,
          total: r.total,
          done,
          progress: r.total > 0 ? Math.round((done / r.total) * 100) : 0,
        }
      }),
      recentActivities: activityRows.map((a) => ({
        id: a.id,
        actorName: a.actor_name,
        action: a.action,
        targetTitle: a.target_title,
        createdAt: a.created_at,
      })),
    }

    res.json(overview)
  })

  return router
}
