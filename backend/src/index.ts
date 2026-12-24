import path from 'node:path'
import fs from 'node:fs'
import express from 'express'
import { createDatabase } from './db/database.js'
import { createApp } from './app.js'

const PORT = Number(process.env.PORT ?? 8787)
const db = createDatabase()
const app = createApp(db)

// 生产容器模式下，若存在前端构建产物目录，则一并托管静态资源并支持 SPA History 回退
const staticDir = process.env.STATIC_DIR || path.resolve(process.cwd(), '../frontend/dist')
if (process.env.SERVE_STATIC === 'true' && fs.existsSync(staticDir)) {
  app.use(express.static(staticDir))
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next()
    res.sendFile(path.join(staticDir, 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`[CourseLab Hub Backend] running at http://localhost:${PORT}`)
})
