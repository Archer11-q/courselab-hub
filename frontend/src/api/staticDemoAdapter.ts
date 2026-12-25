import type { AxiosAdapter, InternalAxiosRequestConfig, AxiosResponse } from 'axios'
import type { AnalyticsOverview, CodeSnippet, Course, LabPriority, LabStatus, LabTask, User, UserRole } from '../types'

const STORAGE_KEY = 'courselab_hub_static_db_v1'
const TOKEN_PREFIX = 'courselab-token:'

interface StoredUser extends User {
  password: string
}

interface StaticDbState {
  nextCourseId: number
  nextLabId: number
  nextSnippetId: number
  nextActivityId: number
  users: StoredUser[]
  courses: Omit<Course, 'progress'>[]
  labs: Omit<LabTask, 'courseName' | 'courseCode'>[]
  snippets: Omit<CodeSnippet, 'courseName'>[]
  activities: Array<{ id: number; actorName: string; action: string; targetTitle: string; createdAt: string }>
}

function createSeedState(): StaticDbState {
  return {
    nextCourseId: 5,
    nextLabId: 11,
    nextSnippetId: 5,
    nextActivityId: 5,
    users: [
      { id: 1, username: 'student', password: '123456', displayName: '张晨曦（学生）', studentId: '20230101', role: 'student', avatarColor: '#4f46e5' },
      { id: 2, username: 'ta', password: '123456', displayName: '林致远（课程助教）', studentId: 'TA-2026-01', role: 'ta', avatarColor: '#0891b2' },
      { id: 3, username: 'teacher', password: '123456', displayName: '陈明远（任课教师）', studentId: 'T-10086', role: 'teacher', avatarColor: '#7c3aed' },
    ],
    courses: [
      { id: 1, code: 'SE3306', name: 'Web前端框架技术与设计', instructor: '陈明远', semester: '2026-2027 第一学期', description: '系统讲授 TypeScript 类型系统、Vue 3 Composition API、React 19 Hooks、跨框架微组件集成、Vitest 组件测试与现代前端工程化实践。', credits: 3.5, color: '#4f46e5', createdAt: '2026-10-01' },
      { id: 2, code: 'CS3104', name: '软件工程与体系结构', instructor: '周晓峰', semester: '2026-2027 第一学期', description: '涵盖软件生命周期、需求分析、前后端分离架构设计、UML 建模、自动化测试与持续集成交付规范。', credits: 3.0, color: '#0891b2', createdAt: '2026-10-01' },
      { id: 3, code: 'CS2402', name: '数据库系统原理与应用', instructor: '王静怡', semester: '2026-2027 第一学期', description: '学习关系代数、SQLite/PostgreSQL 模式设计、外键约束、索引优化与事务一致性保障。', credits: 3.0, color: '#059669', createdAt: '2026-10-01' },
      { id: 4, code: 'CS3210', name: '计算机网络与 Web 安全', instructor: '赵启明', semester: '2026-2027 第一学期', description: '深入理解 HTTP/HTTPS、CORS 跨域策略、JWT 鉴权体系、XSS/CSRF 防护与现代云原生边缘部署。', credits: 2.5, color: '#d97706', createdAt: '2026-10-01' },
    ],
    labs: [
      { id: 1, courseId: 1, title: '实验二：React 项目实战与 Zustand 状态管理', description: '基于 React 函数组件、Hooks 与 Zustand 完成博客与交互应用，实践单向数据流与状态持久化。', status: 'done', priority: 'medium', dueDate: '2026-10-28', score: 95, maxScore: 100, repoUrl: 'https://github.com/Archer11-q/lab2-blog', submissionNotes: '已完成 Zustand 持久化状态管理及响应式 UI，全部验收点通过。', submittedAt: '2026-10-27 21:30:00', updatedAt: '2026-10-27' },
      { id: 2, courseId: 1, title: '实验三：Next.js 全栈博客站与线上部署', description: '使用 Next.js App Router、Server Actions、TanStack Query 构建全栈博客并完成云端部署。', status: 'done', priority: 'high', dueDate: '2026-11-05', score: 96, maxScore: 100, repoUrl: 'https://github.com/Archer11-q/lab3-blog', submissionNotes: '已完成五层架构分层与云托管部署。', submittedAt: '2026-11-02 18:10:00', updatedAt: '2026-11-02' },
      { id: 3, courseId: 1, title: '实验四：Vue 3 Composition API 与 Pinia 迁移', description: '将博客应用迁移至 Vue 3 + Vite + Pinia + Vue Router 4，对比 React 与 Vue 响应式范式差异。', status: 'done', priority: 'medium', dueDate: '2026-11-28', score: 94, maxScore: 100, repoUrl: 'https://github.com/Archer11-q/lab4-blog', submissionNotes: '已完成组合式 API 重构、路由守卫与 Pinia 模块化状态管理。', submittedAt: '2026-11-27 10:15:00', updatedAt: '2026-11-27' },
      { id: 4, courseId: 1, title: '实验五：TypeScript 严格类型与 Vitest 组件测试', description: '编写泛型工具类型、组件单元测试与 Mock 断言，保证核心组件测试覆盖率达标。', status: 'done', priority: 'high', dueDate: '2026-12-10', score: 97, maxScore: 100, repoUrl: 'https://github.com/Archer11-q/lab5-movies', submissionNotes: 'Vitest 全部用例通过，组件测试与类型检查零错误。', submittedAt: '2026-12-09 19:25:00', updatedAt: '2026-12-09' },
      { id: 5, courseId: 1, title: '实验六：前端工程化体验（性能 / 安全 / 鉴权）', description: '排查白屏、401 与长列表性能瓶颈，补齐虚拟滚动、DOMPurify 防 XSS 与三层鉴权。', status: 'review', priority: 'high', dueDate: '2026-12-20', score: 92, maxScore: 100, repoUrl: 'https://github.com/Archer11-q/lab6-engineering', submissionNotes: '已完成安全防御与性能优化对比验证。', submittedAt: '2026-12-18 16:40:00', updatedAt: '2026-12-18' },
      { id: 6, courseId: 1, title: '期末课程设计：跨框架微组件协作平台（CourseLab Hub）', description: 'Vue 3 主应用嵌入 React 19 微组件，前后端分离 + TS + SQLite + Vitest 组件测试率 ≥ 50% + 在线部署。', status: 'in_progress', priority: 'high', dueDate: '2027-01-19', score: null, maxScore: 100, repoUrl: 'https://github.com/Archer11-q/courselab-hub', submissionNotes: '已完成跨框架桥接层、Web Component 封装与自动化测试。', submittedAt: null, updatedAt: '2026-12-25' },
      { id: 7, courseId: 2, title: '实验一：软件需求规格说明书（SRS）与用例建模', description: '按照软件工程规范编写系统功能需求、非功能需求与核心业务时序图。', status: 'done', priority: 'medium', dueDate: '2026-11-15', score: 91, maxScore: 100, repoUrl: '', submissionNotes: '已完成用例图与模块划分评审。', submittedAt: '2026-11-14 20:00:00', updatedAt: '2026-11-14' },
      { id: 8, courseId: 2, title: '实验二：前后端分离 RESTful API 契约设计', description: '设计统一响应结构、错误码规范与接口自动化集成测试方案。', status: 'in_progress', priority: 'medium', dueDate: '2027-01-08', score: null, maxScore: 100, repoUrl: '', submissionNotes: '', submittedAt: null, updatedAt: '2026-12-20' },
      { id: 9, courseId: 3, title: '实验三：关系型数据库范式化设计与索引调优', description: '设计课程-实验-提交记录三层关联表，配置外键级联删除与高频查询索引。', status: 'done', priority: 'high', dueDate: '2026-12-05', score: 93, maxScore: 100, repoUrl: '', submissionNotes: 'SQLite WAL 模式 + 索引查询执行计划已验证。', submittedAt: '2026-12-04 15:20:00', updatedAt: '2026-12-04' },
      { id: 10, courseId: 4, title: '实验二：XSS 攻击复现与 DOMPurify 净化防御', description: '构建富文本输入场景，对比原始 HTML 注入与 DOMPurify 白名单净化后的 DOM 结构差异。', status: 'todo', priority: 'low', dueDate: '2027-01-12', score: null, maxScore: 100, repoUrl: '', submissionNotes: '', submittedAt: null, updatedAt: '2026-12-22' },
    ],
    snippets: [
      { id: 1, courseId: 1, title: 'Vue 3 挂载 React 19 微组件桥接核心代码', language: 'typescript', tags: ['Vue 3', 'React 19', '跨框架桥接'], code: "import { createElement } from 'react'\nimport { createRoot } from 'react-dom/client'\n\nexport function mountReactMicroComponent(container, Component, props) {\n  const root = createRoot(container)\n  root.render(createElement(Component, props))\n  return { update: (p) => root.render(createElement(Component, p)), unmount: () => root.unmount() }\n}", authorName: '张晨曦（学生）', likes: 18, createdAt: '2026-12-10' },
      { id: 2, courseId: 1, title: 'React 19 useSyncExternalStore 订阅跨框架状态', language: 'tsx', tags: ['React 19', 'Hooks', '状态同步'], code: "import { useSyncExternalStore } from 'react'\nimport { crossFrameworkBus } from '../bridge/crossFrameworkBus'\n\nexport function useCrossFrameworkTheme() {\n  return useSyncExternalStore(crossFrameworkBus.subscribe, () => crossFrameworkBus.getSnapshot().theme)\n}", authorName: '林致远（课程助教）', likes: 14, createdAt: '2026-12-12' },
      { id: 3, courseId: 3, title: 'SQLite 外键约束与实验进度聚合查询', language: 'sql', tags: ['SQLite', 'GROUP BY', '聚合统计'], code: "SELECT c.code, c.name, COUNT(l.id) AS total_labs,\n  SUM(CASE WHEN l.status = 'done' THEN 1 ELSE 0 END) AS done_labs\nFROM courses c LEFT JOIN labs l ON l.course_id = c.id\nGROUP BY c.id;", authorName: '王静怡', likes: 11, createdAt: '2026-12-15' },
      { id: 4, courseId: 4, title: 'DOMPurify 富文本安全净化封装', language: 'typescript', tags: ['XSS 防护', 'DOMPurify', 'Web 安全'], code: "import DOMPurify from 'dompurify'\nexport const sanitize = (html) => DOMPurify.sanitize(html, { ALLOWED_TAGS: ['strong', 'code', 'br'] })", authorName: '张晨曦（学生）', likes: 9, createdAt: '2026-12-18' },
    ],
    activities: [
      { id: 4, actorName: '张晨曦（学生）', action: '完成了实验验收', targetTitle: '实验五：TypeScript 严格类型与 Vitest 组件测试', createdAt: '2026-12-09 19:30:00' },
      { id: 3, actorName: '陈明远（任课教师）', action: '更新了实验截止日期', targetTitle: '期末课程设计：跨框架微组件协作平台', createdAt: '2026-12-15 10:00:00' },
      { id: 2, actorName: '林致远（课程助教）', action: '发布了代码范例', targetTitle: 'React 19 useSyncExternalStore 订阅跨框架状态', createdAt: '2026-12-16 14:20:00' },
      { id: 1, actorName: '张晨曦（学生）', action: '提交了实验报告', targetTitle: '实验六：前端工程化体验（性能 / 安全 / 鉴权）', createdAt: '2026-12-18 16:40:00' },
    ],
  }
}

function loadState(): StaticDbState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as StaticDbState
  } catch {
    // ignore storage parse failure
  }
  const seed = createSeedState()
  saveState(seed)
  return seed
}

function saveState(state: StaticDbState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota error
  }
}

function makeResponse<T>(config: InternalAxiosRequestConfig, data: T, status = 200): AxiosResponse<T> {
  return { data, status, statusText: status < 400 ? 'OK' : 'ERROR', headers: {}, config }
}

function makeError(config: InternalAxiosRequestConfig, status: number, error: string): Promise<never> {
  return Promise.reject({ response: { status, data: { error } }, message: error, config })
}

function issueToken(user: User): string {
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify({ id: user.id, role: user.role, username: user.username }))))
  return `${TOKEN_PREFIX}${encoded}`
}

function resolveAuthUser(config: InternalAxiosRequestConfig, state: StaticDbState): User | null {
  const authHeader = String(config.headers?.Authorization ?? config.headers?.authorization ?? '')
  if (!authHeader.startsWith('Bearer ')) return null
  const token = authHeader.slice(7).trim()
  if (!token.startsWith(TOKEN_PREFIX)) return null
  try {
    const parsed = JSON.parse(decodeURIComponent(escape(atob(token.slice(TOKEN_PREFIX.length))))) as { id?: number }
    const found = state.users.find((u) => u.id === parsed.id)
    if (!found) return null
    const { password: _, ...safe } = found
    return safe
  } catch {
    return null
  }
}

function pushActivity(state: StaticDbState, actorName: string, action: string, targetTitle: string): void {
  state.activities.unshift({
    id: state.nextActivityId++,
    actorName,
    action,
    targetTitle,
    createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
  })
  state.activities = state.activities.slice(0, 20)
}

export const staticDemoAdapter: AxiosAdapter = async (config) => {
  const state = loadState()
  const method = (config.method || 'get').toUpperCase()
  const rawUrl = config.url || ''
  const path = rawUrl.replace(/^\/api/, '').split('?')[0]
  const body = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : (config.data ?? {})

  if (path === '/health' && method === 'GET') {
    return makeResponse(config, { status: 'ok', service: 'courselab-hub-pages-static', timestamp: new Date().toISOString() })
  }

  if (path === '/auth/login' && method === 'POST') {
    const found = state.users.find((u) => u.username === String(body.username || '').trim() && u.password === body.password)
    if (!found) {
      return makeError(config, 401, '用户名或密码错误（测试账号：student / ta / teacher，密码 123456）')
    }
    const { password: _, ...user } = found
    return makeResponse(config, { token: issueToken(user), user })
  }

  const user = resolveAuthUser(config, state)
  if (!user) {
    return makeError(config, 401, '未登录或认证令牌已失效，请重新登录')
  }

  if (path === '/auth/me' && method === 'GET') {
    return makeResponse(config, { user })
  }

  if (path === '/courses' && method === 'GET') {
    const courses: Course[] = state.courses.map((c) => {
      const cLabs = state.labs.filter((l) => l.courseId === c.id)
      const done = cLabs.filter((l) => l.status === 'done').length
      return { ...c, progress: cLabs.length ? Math.round((done / cLabs.length) * 100) : 0 }
    })
    return makeResponse(config, { courses })
  }

  if (path === '/courses' && method === 'POST') {
    const code = String(body.code || '').trim().toUpperCase()
    const name = String(body.name || '').trim()
    if (!code || !name) return makeError(config, 400, '课程编号和课程名称不能为空')
    if (state.courses.some((c) => c.code === code)) return makeError(config, 409, `课程编号 ${code} 已存在`)
    const created = {
      id: state.nextCourseId++,
      code,
      name,
      instructor: String(body.instructor || '待定教师').trim(),
      semester: String(body.semester || '2026-2027 第一学期').trim(),
      description: String(body.description || '暂无课程简介').trim(),
      credits: Number(body.credits || 3.0),
      color: String(body.color || '#4f46e5'),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    state.courses.push(created)
    pushActivity(state, user.displayName, '创建了新课程', `${created.code} ${created.name}`)
    saveState(state)
    return makeResponse(config, { course: { ...created, progress: 0 } }, 201)
  }

  const courseDeleteMatch = path.match(/^\/courses\/(\d+)$/)
  if (courseDeleteMatch && method === 'DELETE') {
    if (user.role !== ('teacher' as UserRole) && user.role !== ('ta' as UserRole)) {
      return makeError(config, 403, '权限不足：仅教师或助教可删除课程')
    }
    const id = Number(courseDeleteMatch[1])
    const existing = state.courses.find((c) => c.id === id)
    if (!existing) return makeError(config, 404, '课程不存在')
    state.courses = state.courses.filter((c) => c.id !== id)
    state.labs = state.labs.filter((l) => l.courseId !== id)
    state.snippets = state.snippets.filter((s) => s.courseId !== id)
    pushActivity(state, user.displayName, '移除了课程', existing.name)
    saveState(state)
    return makeResponse(config, { deleted: true, id })
  }

  if (path === '/labs' && method === 'GET') {
    const labs: LabTask[] = state.labs.map((l) => {
      const c = state.courses.find((item) => item.id === l.courseId)
      return { ...l, courseName: c?.name, courseCode: c?.code }
    })
    return makeResponse(config, { labs })
  }

  if (path === '/labs' && method === 'POST') {
    if (!body.courseId || !String(body.title || '').trim()) return makeError(config, 400, '所属课程和实验标题不能为空')
    const created = {
      id: state.nextLabId++,
      courseId: Number(body.courseId),
      title: String(body.title).trim(),
      description: String(body.description || '按实验指导书完成代码实现。').trim(),
      status: 'todo' as LabStatus,
      priority: (body.priority || 'medium') as LabPriority,
      dueDate: String(body.dueDate || '2027-01-19'),
      score: null,
      maxScore: 100,
      repoUrl: '',
      submissionNotes: '',
      submittedAt: null,
      updatedAt: new Date().toISOString().slice(0, 10),
    }
    state.labs.push(created)
    pushActivity(state, user.displayName, '新建了实验任务', created.title)
    saveState(state)
    const c = state.courses.find((item) => item.id === created.courseId)
    return makeResponse(config, { lab: { ...created, courseName: c?.name, courseCode: c?.code } }, 201)
  }

  const labStatusMatch = path.match(/^\/labs\/(\d+)\/status$/)
  if (labStatusMatch && method === 'PATCH') {
    const validStatuses: LabStatus[] = ['todo', 'in_progress', 'review', 'done']
    if (!validStatuses.includes(body.status as LabStatus)) {
      return makeError(config, 400, '无效的目标状态')
    }
    const lab = state.labs.find((l) => l.id === Number(labStatusMatch[1]))
    if (!lab) return makeError(config, 404, '实验任务不存在')
    lab.status = body.status as LabStatus
    lab.updatedAt = new Date().toISOString().slice(0, 10)
    pushActivity(state, user.displayName, `将实验状态更新为 ${lab.status}`, lab.title)
    saveState(state)
    return makeResponse(config, { lab })
  }

  const labSubmitMatch = path.match(/^\/labs\/(\d+)\/submit$/)
  if (labSubmitMatch && method === 'POST') {
    const lab = state.labs.find((l) => l.id === Number(labSubmitMatch[1]))
    if (!lab) return makeError(config, 404, '实验任务不存在')
    lab.repoUrl = String(body.repoUrl || '').trim()
    lab.submissionNotes = String(body.submissionNotes || '').trim()
    lab.status = 'review'
    lab.submittedAt = new Date().toISOString().slice(0, 19).replace('T', ' ')
    pushActivity(state, user.displayName, '提交了实验成果', lab.title)
    saveState(state)
    return makeResponse(config, { lab })
  }

  const labGradeMatch = path.match(/^\/labs\/(\d+)\/grade$/)
  if (labGradeMatch && method === 'PATCH') {
    if (user.role !== ('teacher' as UserRole) && user.role !== ('ta' as UserRole)) {
      return makeError(config, 403, '权限不足：仅教师或助教可评分')
    }
    const score = Number(body.score)
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      return makeError(config, 400, '请输入 0-100 之间的有效评分')
    }
    const lab = state.labs.find((l) => l.id === Number(labGradeMatch[1]))
    if (!lab) return makeError(config, 404, '实验任务不存在')
    lab.score = score
    lab.status = 'done'
    pushActivity(state, user.displayName, `批改评分（${lab.score} 分）`, lab.title)
    saveState(state)
    return makeResponse(config, { lab })
  }

  if (path === '/snippets' && method === 'GET') {
    const snippets: CodeSnippet[] = state.snippets.map((s) => ({
      ...s,
      courseName: state.courses.find((c) => c.id === s.courseId)?.name,
    }))
    return makeResponse(config, { snippets })
  }

  if (path === '/snippets' && method === 'POST') {
    const created = {
      id: state.nextSnippetId++,
      courseId: Number(body.courseId),
      title: String(body.title || '').trim(),
      language: (body.language || 'typescript') as CodeSnippet['language'],
      tags: Array.isArray(body.tags) ? body.tags : [],
      code: String(body.code || ''),
      authorName: user.displayName,
      likes: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    }
    state.snippets.unshift(created)
    pushActivity(state, user.displayName, '分享了代码片段', created.title)
    saveState(state)
    return makeResponse(config, { snippet: created }, 201)
  }

  const snippetLikeMatch = path.match(/^\/snippets\/(\d+)\/like$/)
  if (snippetLikeMatch && method === 'POST') {
    const snippet = state.snippets.find((s) => s.id === Number(snippetLikeMatch[1]))
    if (!snippet) return makeError(config, 404, '代码片段不存在')
    snippet.likes += 1
    saveState(state)
    return makeResponse(config, { snippet })
  }

  if (path === '/analytics/overview' && method === 'GET') {
    const completedLabs = state.labs.filter((l) => l.status === 'done').length
    const inProgressLabs = state.labs.filter((l) => l.status === 'in_progress').length
    const reviewLabs = state.labs.filter((l) => l.status === 'review').length
    const todoLabs = state.labs.filter((l) => l.status === 'todo').length
    const scored = state.labs.filter((l) => typeof l.score === 'number')
    const averageScore = scored.length
      ? Math.round((scored.reduce((acc, l) => acc + (l.score ?? 0), 0) / scored.length) * 10) / 10
      : 0

    const overview: AnalyticsOverview = {
      totalCourses: state.courses.length,
      totalLabs: state.labs.length,
      completedLabs,
      inProgressLabs,
      reviewLabs,
      todoLabs,
      averageScore,
      totalSnippets: state.snippets.length,
      courseBreakdown: state.courses.map((c) => {
        const cLabs = state.labs.filter((l) => l.courseId === c.id)
        const done = cLabs.filter((l) => l.status === 'done').length
        return {
          courseId: c.id,
          code: c.code,
          name: c.name,
          color: c.color,
          total: cLabs.length,
          done,
          progress: cLabs.length ? Math.round((done / cLabs.length) * 100) : 0,
        }
      }),
      recentActivities: state.activities.slice(0, 8),
    }
    return makeResponse(config, overview)
  }

  return makeError(config, 404, `未找到接口：${method} ${path}`)
}
