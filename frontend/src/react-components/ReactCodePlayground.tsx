import React, { useMemo, useState } from 'react'
import type { CodeSnippet, Course } from '../types'
import { crossFrameworkBus } from '../bridge/crossFrameworkBus'

export interface ReactCodePlaygroundProps {
  snippets: CodeSnippet[]
  courses: Course[]
  onLike: (snippetId: number) => void
  onCreate: (payload: {
    courseId: number
    title: string
    language: CodeSnippet['language']
    tags: string[]
    code: string
  }) => void
}

const LANGS: Array<'all' | CodeSnippet['language']> = ['all', 'typescript', 'tsx', 'vue', 'sql', 'css']

export const ReactCodePlayground: React.FC<ReactCodePlaygroundProps> = ({
  snippets,
  courses,
  onLike,
  onCreate,
}) => {
  const [search, setSearch] = useState('')
  const [langFilter, setLangFilter] = useState<'all' | CodeSnippet['language']>('all')
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [courseId, setCourseId] = useState<number>(courses[0]?.id ?? 1)
  const [language, setLanguage] = useState<CodeSnippet['language']>('typescript')
  const [tagsText, setTagsText] = useState('Vue 3, React 19')
  const [code, setCode] = useState('')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return snippets.filter((s) => {
      if (langFilter !== 'all' && s.language !== langFilter) return false
      if (!q) return true
      return (
        s.title.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q))
      )
    })
  }, [snippets, search, langFilter])

  const handleCopy = async (snippet: CodeSnippet) => {
    try {
      await navigator.clipboard?.writeText(snippet.code)
    } catch {
      // jsdom or restricted clipboard fallback
    }
    setCopiedId(snippet.id)
    crossFrameworkBus.recordEvent('React -> Vue', 'snippet:copy', `复制代码片段：${snippet.title}`)
    setTimeout(() => setCopiedId(null), 1500)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !code.trim()) return
    const tags = tagsText
      .split(/[,，]/)
      .map((t) => t.trim())
      .filter(Boolean)
    onCreate({
      courseId: courseId || courses[0]?.id || 1,
      title: title.trim(),
      language,
      tags,
      code,
    })
    crossFrameworkBus.recordEvent('React -> Vue', 'snippet:create', `新建代码片段：${title.trim()}`)
    setTitle('')
    setCode('')
    setShowForm(false)
  }

  return (
    <div data-testid="react-code-playground" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold">代码片段协作工作台</span>
          <span className="micro-badge-react">⚛ React 19 微组件</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索标题、标签或代码关键字..."
            className="w-56 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            {showForm ? '收起表单' : '+ 分享代码片段'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {LANGS.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLangFilter(l)}
            className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
              langFilter === l
                ? 'bg-slate-900 text-white dark:bg-indigo-600'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {l === 'all' ? '全部语言' : l.toUpperCase()}
          </button>
        ))}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 dark:border-indigo-900 dark:bg-indigo-950/30"
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="代码片段标题（如：Pinia 异步 Action 范例）"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            />
            <select
              value={courseId}
              onChange={(e) => setCourseId(Number(e.target.value))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} {c.name}
                </option>
              ))}
            </select>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as CodeSnippet['language'])}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="typescript">TypeScript</option>
              <option value="tsx">React TSX</option>
              <option value="vue">Vue SFC</option>
              <option value="sql">SQL</option>
              <option value="css">CSS</option>
            </select>
          </div>
          <input
            type="text"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="标签（用逗号分隔）"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
          />
          <textarea
            required
            rows={5}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="粘贴或编写代码片段..."
            className="w-full rounded-lg border border-slate-300 bg-slate-950 p-3 font-mono text-xs text-slate-100 dark:border-slate-700"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              发布并持久化到 SQLite
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((snippet) => (
          <article
            key={snippet.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 p-4 dark:border-slate-800">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{snippet.title}</h4>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                  <span>{snippet.courseName ?? `课程 #${snippet.courseId}`}</span>
                  <span>·</span>
                  <span>{snippet.authorName}</span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {snippet.language}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopy(snippet)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                >
                  {copiedId === snippet.id ? '已复制 ✓' : '复制'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    crossFrameworkBus.recordEvent('React -> Vue', 'snippet:like', snippet.title)
                    onLike(snippet.id)
                  }}
                  className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300"
                >
                  ♥ {snippet.likes}
                </button>
              </div>
            </div>

            <pre className="flex-1 overflow-x-auto bg-slate-950 p-4 font-mono text-xs leading-relaxed text-sky-100">
              <code>{snippet.code}</code>
            </pre>

            <div className="flex flex-wrap gap-1.5 border-t border-slate-100 px-4 py-2.5 dark:border-slate-800">
              {snippet.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
