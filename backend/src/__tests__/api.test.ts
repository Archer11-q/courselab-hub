import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import { createDatabase } from '../db/database.js'
import { createApp } from '../app.js'

describe('CourseLab Hub Backend API & SQLite Integration', () => {
  let app: ReturnType<typeof createApp>
  let studentToken = ''
  let teacherToken = ''

  beforeEach(async () => {
    const db = createDatabase(':memory:')
    app = createApp(db)

    const studentLogin = await request(app).post('/api/auth/login').send({ username: 'student', password: '123456' })
    studentToken = studentLogin.body.token

    const teacherLogin = await request(app).post('/api/auth/login').send({ username: 'teacher', password: '123456' })
    teacherToken = teacherLogin.body.token
  })

  it('GET /api/health returns service status', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('ok')
  })

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/courses')
    expect(res.status).toBe(401)
  })

  it('lists seeded courses and supports creating a new course', async () => {
    const listRes = await request(app).get('/api/courses').set('Authorization', `Bearer ${studentToken}`)
    expect(listRes.status).toBe(200)
    expect(listRes.body.courses.length).toBeGreaterThanOrEqual(4)

    const createRes = await request(app)
      .post('/api/courses')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ code: 'CS4099', name: '云计算与边缘部署', instructor: '李老师', credits: 2.0 })
    expect(createRes.status).toBe(201)
    expect(createRes.body.course.code).toBe('CS4099')
  })

  it('updates lab status, submits lab, and enforces role-based grading', async () => {
    const labsRes = await request(app).get('/api/labs').set('Authorization', `Bearer ${studentToken}`)
    expect(labsRes.status).toBe(200)
    const firstLab = labsRes.body.labs[0]

    const patchRes = await request(app)
      .patch(`/api/labs/${firstLab.id}/status`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ status: 'in_progress' })
    expect(patchRes.status).toBe(200)
    expect(patchRes.body.lab.status).toBe('in_progress')

    const submitRes = await request(app)
      .post(`/api/labs/${firstLab.id}/submit`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ repoUrl: 'https://github.com/Archer11-q/demo', submissionNotes: '已完成测试' })
    expect(submitRes.status).toBe(200)
    expect(submitRes.body.lab.status).toBe('review')

    // Student cannot grade (403)
    const forbiddenGrade = await request(app)
      .patch(`/api/labs/${firstLab.id}/grade`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ score: 98 })
    expect(forbiddenGrade.status).toBe(403)

    // Teacher can grade (200)
    const okGrade = await request(app)
      .patch(`/api/labs/${firstLab.id}/grade`)
      .set('Authorization', `Bearer ${teacherToken}`)
      .send({ score: 98 })
    expect(okGrade.status).toBe(200)
    expect(okGrade.body.lab.score).toBe(98)
    expect(okGrade.body.lab.status).toBe('done')
  })

  it('creates and likes code snippets, and aggregates analytics overview', async () => {
    const createRes = await request(app)
      .post('/api/snippets')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        courseId: 1,
        title: 'Pinia Store 范例',
        language: 'typescript',
        tags: ['Pinia', 'Vue3'],
        code: 'export const useDemoStore = defineStore("demo", () => ({}))',
      })
    expect(createRes.status).toBe(201)

    const likeRes = await request(app)
      .post(`/api/snippets/${createRes.body.snippet.id}/like`)
      .set('Authorization', `Bearer ${studentToken}`)
    expect(likeRes.status).toBe(200)
    expect(likeRes.body.snippet.likes).toBe(1)

    const analyticsRes = await request(app).get('/api/analytics/overview').set('Authorization', `Bearer ${studentToken}`)
    expect(analyticsRes.status).toBe(200)
    expect(analyticsRes.body.totalCourses).toBeGreaterThanOrEqual(4)
    expect(analyticsRes.body.courseBreakdown.length).toBeGreaterThanOrEqual(4)
  })
})
