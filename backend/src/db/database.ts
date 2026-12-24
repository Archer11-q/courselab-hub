import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'

export function createDatabase(dbPath?: string): DatabaseSync {
  const resolvedPath = dbPath ?? process.env.DB_PATH ?? path.resolve(process.cwd(), 'data', 'courselab.sqlite')

  if (resolvedPath !== ':memory:') {
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true })
  }

  const db = new DatabaseSync(resolvedPath)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')

  initSchema(db)
  seedIfEmpty(db)
  return db
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      display_name TEXT NOT NULL,
      student_id TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'ta', 'teacher')),
      avatar_color TEXT NOT NULL DEFAULT '#4f46e5'
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      instructor TEXT NOT NULL,
      semester TEXT NOT NULL,
      description TEXT NOT NULL,
      credits REAL NOT NULL DEFAULT 3.0,
      color TEXT NOT NULL DEFAULT '#4f46e5',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS labs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo', 'in_progress', 'review', 'done')),
      priority TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('low', 'medium', 'high')),
      due_date TEXT NOT NULL,
      score REAL,
      max_score REAL NOT NULL DEFAULT 100,
      repo_url TEXT NOT NULL DEFAULT '',
      submission_notes TEXT NOT NULL DEFAULT '',
      submitted_at TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS snippets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      language TEXT NOT NULL CHECK(language IN ('typescript', 'vue', 'tsx', 'sql', 'css')),
      tags TEXT NOT NULL DEFAULT '[]',
      code TEXT NOT NULL,
      author_name TEXT NOT NULL,
      likes INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_name TEXT NOT NULL,
      action TEXT NOT NULL,
      target_title TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_labs_course_id ON labs(course_id);
    CREATE INDEX IF NOT EXISTS idx_labs_status ON labs(status);
    CREATE INDEX IF NOT EXISTS idx_snippets_course_id ON snippets(course_id);
  `)
}

function seedIfEmpty(db: DatabaseSync): void {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number }
  if (userCount.count > 0) return

  const insertUser = db.prepare(`
    INSERT INTO users (username, password, display_name, student_id, role, avatar_color)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  insertUser.run('student', '123456', '【待补充：学生姓名】', '【待补充：学号】', 'student', '#4f46e5')
  insertUser.run('ta', '123456', '林致远（课程助教）', 'TA-2026-01', 'ta', '#0891b2')
  insertUser.run('teacher', '123456', '陈明远（任课教师）', 'T-10086', 'teacher', '#7c3aed')

  const insertCourse = db.prepare(`
    INSERT INTO courses (code, name, instructor, semester, description, credits, color)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)
  const c1 = insertCourse.run(
    'SE3306',
    'Web前端框架技术与设计',
    '陈明远',
    '2026-2027 第一学期',
    '系统讲授 TypeScript 类型系统、Vue 3 Composition API、React 19 Hooks、跨框架微组件集成、Vitest 组件测试与现代前端工程化实践。',
    3.5,
    '#4f46e5',
  ).lastInsertRowid

  const c2 = insertCourse.run(
    'CS3104',
    '软件工程与体系结构',
    '周晓峰',
    '2026-2027 第一学期',
    '涵盖软件生命周期、需求分析、前后端分离架构设计、UML 建模、自动化测试与持续集成交付规范。',
    3.0,
    '#0891b2',
  ).lastInsertRowid

  const c3 = insertCourse.run(
    'CS2402',
    '数据库系统原理与应用',
    '王静怡',
    '2026-2027 第一学期',
    '学习关系代数、SQLite/PostgreSQL 模式设计、外键约束、索引优化与事务一致性保障。',
    3.0,
    '#059669',
  ).lastInsertRowid

  const c4 = insertCourse.run(
    'CS3210',
    '计算机网络与 Web 安全',
    '赵启明',
    '2026-2027 第一学期',
    '深入理解 HTTP/HTTPS、CORS 跨域策略、JWT 鉴权体系、XSS/CSRF 防护与现代云原生边缘部署。',
    2.5,
    '#d97706',
  ).lastInsertRowid

  const insertLab = db.prepare(`
    INSERT INTO labs (course_id, title, description, status, priority, due_date, score, max_score, repo_url, submission_notes, submitted_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  insertLab.run(
    c1,
    '实验二：React 项目实战与 Zustand 状态管理',
    '基于 React 函数组件、Hooks 与 Zustand 完成博客与交互应用，实践单向数据流与状态持久化。',
    'done',
    'medium',
    '2026-10-28',
    95,
    100,
    'https://github.com/Archer11-q/lab2-blog',
    '已完成 Zustand 持久化状态管理及响应式 UI，全部验收点通过。',
    '2026-10-27 21:30:00',
  )
  insertLab.run(
    c1,
    '实验三：Next.js 全栈博客站与线上部署',
    '使用 Next.js App Router、Server Actions、TanStack Query 构建全栈博客并完成云端部署。',
    'done',
    'high',
    '2026-11-05',
    96,
    100,
    'https://github.com/Archer11-q/lab3-blog',
    '已完成五层架构分层与 CloudBase 云托管部署。',
    '2026-11-02 18:10:00',
  )
  insertLab.run(
    c1,
    '实验四：Vue 3 Composition API 与 Pinia 迁移',
    '将博客应用迁移至 Vue 3 + Vite + Pinia + Vue Router 4，对比 React 与 Vue 响应式范式差异。',
    'done',
    'medium',
    '2026-11-28',
    94,
    100,
    'https://github.com/Archer11-q/lab4-blog',
    '已完成组合式 API 重构、路由守卫与 Pinia 模块化状态管理。',
    '2026-11-27 10:15:00',
  )
  insertLab.run(
    c1,
    '实验五：TypeScript 严格类型与 Vitest 组件测试',
    '编写泛型工具类型、组件单元测试与 Mock 断言，保证核心组件测试覆盖率达标。',
    'done',
    'high',
    '2026-12-10',
    97,
    100,
    'https://github.com/Archer11-q/lab5-movies',
    'Vitest 全部用例通过，组件测试与类型检查零错误。',
    '2026-12-09 19:25:00',
  )
  insertLab.run(
    c1,
    '实验六：前端工程化体验（性能 / 安全 / 鉴权）',
    '排查白屏、401 与长列表性能瓶颈，补齐虚拟滚动、DOMPurify 防 XSS 与三层鉴权。',
    'review',
    'high',
    '2026-12-20',
    92,
    100,
    'https://github.com/Archer11-q/lab6-engineering',
    '已上线 EdgeOne Pages，等待助教最终复核性能报告。',
    '2026-12-18 16:40:00',
  )
  insertLab.run(
    c1,
    '期末课程设计：跨框架微组件协作平台（CourseLab Hub）',
    'Vue 3 主应用嵌入 React 19 微组件，前后端分离 + TS + SQLite + Vitest 组件测试率 ≥ 50% + 在线部署。',
    'in_progress',
    'high',
    '2027-01-19',
    null,
    100,
    'https://github.com/Archer11-q/courselab-hub',
    '正在完善跨框架事件总线、Web Component 封装与 15 页课程设计文档。',
    null,
  )
  insertLab.run(
    c2,
    '实验一：软件需求规格说明书（SRS）与用例建模',
    '按照软件工程规范编写系统功能需求、非功能需求与核心业务时序图。',
    'done',
    'medium',
    '2026-11-15',
    91,
    100,
    '',
    '已完成用例图与模块划分评审。',
    '2026-11-14 20:00:00',
  )
  insertLab.run(
    c2,
    '实验二：前后端分离 RESTful API 契约设计',
    '设计统一响应结构、错误码规范与接口自动化集成测试方案。',
    'in_progress',
    'medium',
    '2027-01-08',
    null,
    100,
    '',
    '',
    null,
  )
  insertLab.run(
    c3,
    '实验三：关系型数据库范式化设计与索引调优',
    '设计课程-实验-提交记录三层关联表，配置外键级联删除与高频查询索引。',
    'done',
    'high',
    '2026-12-05',
    93,
    100,
    '',
    'SQLite WAL 模式 + 索引查询执行计划已验证。',
    '2026-12-04 15:20:00',
  )
  insertLab.run(
    c4,
    '实验二：XSS 攻击复现与 DOMPurify 净化防御',
    '构建富文本输入场景，对比原始 HTML 注入与 DOMPurify 白名单净化后的 DOM 结构差异。',
    'todo',
    'low',
    '2027-01-12',
    null,
    100,
    '',
    '',
    null,
  )

  const insertSnippet = db.prepare(`
    INSERT INTO snippets (course_id, title, language, tags, code, author_name, likes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)

  insertSnippet.run(
    c1,
    'Vue 3 挂载 React 19 微组件桥接核心代码',
    'typescript',
    JSON.stringify(['Vue 3', 'React 19', '跨框架桥接']),
    `import { createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'

export function mountReactMicroComponent<P extends object>(
  container: HTMLElement,
  Component: React.ComponentType<P>,
  props: P,
): { update: (nextProps: P) => void; unmount: () => void } {
  const root: Root = createRoot(container)
  root.render(createElement(Component, props))
  return {
    update: (nextProps: P) => root.render(createElement(Component, nextProps)),
    unmount: () => root.unmount(),
  }
}`,
    '【待补充：学生姓名】',
    18,
  )

  insertSnippet.run(
    c1,
    'React 19 useSyncExternalStore 订阅跨框架状态',
    'tsx',
    JSON.stringify(['React 19', 'Hooks', '状态同步']),
    `import { useSyncExternalStore } from 'react'
import { crossFrameworkBus } from '../bridge/crossFrameworkBus'

export function useCrossFrameworkTheme() {
  return useSyncExternalStore(
    (listener) => crossFrameworkBus.subscribe('theme', listener),
    () => crossFrameworkBus.getTheme(),
  )
}`,
    '林致远（课程助教）',
    14,
  )

  insertSnippet.run(
    c3,
    'SQLite 外键约束与实验进度聚合查询',
    'sql',
    JSON.stringify(['SQLite', 'GROUP BY', '聚合统计']),
    `SELECT
  c.id AS course_id,
  c.code,
  c.name,
  COUNT(l.id) AS total_labs,
  SUM(CASE WHEN l.status = 'done' THEN 1 ELSE 0 END) AS done_labs
FROM courses c
LEFT JOIN labs l ON l.course_id = c.id
GROUP BY c.id
ORDER BY c.id ASC;`,
    '王静怡',
    11,
  )

  insertSnippet.run(
    c4,
    'DOMPurify 富文本安全净化封装',
    'typescript',
    JSON.stringify(['XSS 防护', 'DOMPurify', 'Web 安全']),
    `import DOMPurify from 'dompurify'

export function sanitizeMarkdownHtml(rawHtml: string): string {
  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: ['p', 'strong', 'em', 'code', 'pre', 'ul', 'ol', 'li', 'a', 'blockquote', 'h3', 'h4'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
  })
}`,
    '【待补充：学生姓名】',
    9,
  )

  const insertActivity = db.prepare(`
    INSERT INTO activities (actor_name, action, target_title)
    VALUES (?, ?, ?)
  `)
  insertActivity.run('【待补充：学生姓名】', '提交了实验报告', '实验六：前端工程化体验（性能 / 安全 / 鉴权）')
  insertActivity.run('林致远（课程助教）', '发布了代码范例', 'React 19 useSyncExternalStore 订阅跨框架状态')
  insertActivity.run('陈明远（任课教师）', '更新了实验截止日期', '期末课程设计：跨框架微组件协作平台')
  insertActivity.run('【待补充：学生姓名】', '完成了实验验收', '实验五：TypeScript 严格类型与 Vitest 组件测试')
}
