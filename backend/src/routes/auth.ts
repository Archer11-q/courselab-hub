import { Router } from 'express'
import type { DatabaseSync } from 'node:sqlite'
import { issueToken, createAuthMiddleware, type AuthenticatedRequest } from '../middleware/auth.js'
import type { User, UserRole } from '../types/models.js'

export function createAuthRouter(db: DatabaseSync): Router {
  const router = Router()
  const requireAuth = createAuthMiddleware(db)

  router.post('/login', (req, res) => {
    const { username, password } = req.body as { username?: string; password?: string }
    if (!username || !password) {
      res.status(400).json({ error: '请输入用户名和密码' })
      return
    }

    const row = db
      .prepare('SELECT id, username, password, display_name, student_id, role, avatar_color FROM users WHERE username = ?')
      .get(username.trim()) as
      | {
          id: number
          username: string
          password: string
          display_name: string
          student_id: string
          role: UserRole
          avatar_color: string
        }
      | undefined

    if (!row || row.password !== password) {
      res.status(401).json({ error: '用户名或密码错误（演示账号：student / ta / teacher，密码 123456）' })
      return
    }

    const user: User = {
      id: row.id,
      username: row.username,
      displayName: row.display_name,
      studentId: row.student_id,
      role: row.role,
      avatarColor: row.avatar_color,
    }
    const token = issueToken(user)
    res.json({ token, user })
  })

  router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user })
  })

  return router
}
