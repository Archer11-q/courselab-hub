import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiClient } from '../api/client'
import type { AnalyticsOverview, CodeSnippet, Course, LabPriority, LabStatus, LabTask } from '../types'

export const useWorkspaceStore = defineStore('workspace', () => {
  const courses = ref<Course[]>([])
  const labs = ref<LabTask[]>([])
  const snippets = ref<CodeSnippet[]>([])
  const analytics = ref<AnalyticsOverview | null>(null)
  const loading = ref(false)

  async function refreshAll(): Promise<void> {
    loading.value = true
    try {
      const [coursesRes, labsRes, snippetsRes, analyticsRes] = await Promise.all([
        apiClient.get<{ courses: Course[] }>('/courses'),
        apiClient.get<{ labs: LabTask[] }>('/labs'),
        apiClient.get<{ snippets: CodeSnippet[] }>('/snippets'),
        apiClient.get<AnalyticsOverview>('/analytics/overview'),
      ])
      courses.value = coursesRes.data.courses
      labs.value = labsRes.data.labs
      snippets.value = snippetsRes.data.snippets
      analytics.value = analyticsRes.data
    } finally {
      loading.value = false
    }
  }

  async function createCourse(payload: {
    code: string
    name: string
    instructor: string
    semester: string
    description: string
    credits: number
    color: string
  }): Promise<Course> {
    const { data } = await apiClient.post<{ course: Course }>('/courses', payload)
    await refreshAll()
    return data.course
  }

  async function deleteCourse(courseId: number): Promise<void> {
    await apiClient.delete(`/courses/${courseId}`)
    await refreshAll()
  }

  async function createLab(payload: {
    courseId: number
    title: string
    description: string
    priority: LabPriority
    dueDate: string
  }): Promise<LabTask> {
    const { data } = await apiClient.post<{ lab: LabTask }>('/labs', payload)
    await refreshAll()
    return data.lab
  }

  async function updateLabStatus(labId: number, status: LabStatus): Promise<void> {
    await apiClient.patch(`/labs/${labId}/status`, { status })
    await refreshAll()
  }

  async function submitLab(labId: number, repoUrl: string, submissionNotes: string): Promise<void> {
    await apiClient.post(`/labs/${labId}/submit`, { repoUrl, submissionNotes })
    await refreshAll()
  }

  async function gradeLab(labId: number, score: number): Promise<void> {
    await apiClient.patch(`/labs/${labId}/grade`, { score })
    await refreshAll()
  }

  async function createSnippet(payload: {
    courseId: number
    title: string
    language: CodeSnippet['language']
    tags: string[]
    code: string
  }): Promise<CodeSnippet> {
    const { data } = await apiClient.post<{ snippet: CodeSnippet }>('/snippets', payload)
    await refreshAll()
    return data.snippet
  }

  async function likeSnippet(snippetId: number): Promise<void> {
    await apiClient.post(`/snippets/${snippetId}/like`)
    const target = snippets.value.find((s) => s.id === snippetId)
    if (target) target.likes += 1
  }

  return {
    courses,
    labs,
    snippets,
    analytics,
    loading,
    refreshAll,
    createCourse,
    deleteCourse,
    createLab,
    updateLabStatus,
    submitLab,
    gradeLab,
    createSnippet,
    likeSnippet,
  }
})
