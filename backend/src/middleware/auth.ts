import type { Request, Response, NextFunction } from 'express'
import type { DatabaseSync } from 'node:sqlite'
import type { User, UserRole } from '../types/models.js'

export interface AuthenticatedRequest extends Request {
  user?: User
}

const TOKEN_PREFIX = 'courselab-token:'

export function issueToken(user: User): string {
  const payload = Buffer.from(JSON.stringify({ id: user.id, role: user.role, username: user.username })).toString('base64url')
  return `${TOKEN_PREFIX}${payload}`
}

export function parseToken(token: string): { id: number; role: UserRole; username: string } | null {
  if (!token.startsWith(TOKEN_PREFIX)) return null
  try {
    const raw = Buffer.from(token.slice(TOKEN_PREFIX.length), 'base64url').toString('utf8')
    const parsed = JSON.parse(raw) as { id?: number; role?: UserRole; username?: string }
    if (typeof parsed.id === 'number' && parsed.role && parsed.username) {
      return { id: parsed.id, role: parsed.role, username: parsed.username }
    }
    return null
  } catch {
    return null
  }
}

export function createAuthMiddleware(db: DatabaseSync) {
  return function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: '未登录或缺少认证令牌（Authorization Bearer）' })
      return
    }

    const token = authHeader.slice(7).trim()
    const payload = parseToken(token)
    if (!payload) {
      res.status(401).json({ error: '认证令牌无效或已过期，请重新登录' })
      return
    }

    const row = db
      .prepare('SELECT id, username, display_name, student_id, role, avatar_color FROM users WHERE id = ?')
      .get(payload.id) as
      | {
          id: number
          username: string
          display_name: string
          student_id: string
          role: UserRole
          avatar_color: string
        }
      | undefined

    if (!row) {
      res.status(401).json({ error: '用户不存在，请重新登录' })
      return
    }

    req.user = {
      id: row.id,
      username: row.username,
      displayName: row.display_name,
      studentId: row.student_id,
      role: row.role,
      avatarColor: row.avatar_color,
    }
    next()
  }
}

export function requireRole(...roles: UserRole[]) {
  return function roleGuard(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    if (!req.user) {
      res.status(401).json({ error: '请先登录' })
      return
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: `权限不足：该操作仅限 ${roles.join(' / ')} 角色` })
      return
    }
    next()
  }
}
