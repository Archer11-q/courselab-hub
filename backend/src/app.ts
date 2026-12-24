import express from 'express'
import cors from 'cors'
import type { DatabaseSync } from 'node:sqlite'
import { createAuthRouter } from './routes/auth.js'
import { createCoursesRouter } from './routes/courses.js'
import { createLabsRouter } from './routes/labs.js'
import { createSnippetsRouter } from './routes/snippets.js'
import { createAnalyticsRouter } from './routes/analytics.js'

export function createApp(db: DatabaseSync): express.Express {
  const app = express()

  app.use(cors())
  app.use(express.json({ limit: '1mb' }))

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'courselab-hub-backend', timestamp: new Date().toISOString() })
  })

  app.use('/api/auth', createAuthRouter(db))
  app.use('/api/courses', createCoursesRouter(db))
  app.use('/api/labs', createLabsRouter(db))
  app.use('/api/snippets', createSnippetsRouter(db))
  app.use('/api/analytics', createAnalyticsRouter(db))

  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[API Error]', err)
    res.status(500).json({ error: err.message || '服务器内部错误' })
  })

  return app
}
