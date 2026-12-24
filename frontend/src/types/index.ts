export type UserRole = 'student' | 'ta' | 'teacher'

export interface User {
  id: number
  username: string
  displayName: string
  studentId: string
  role: UserRole
  avatarColor: string
}

export interface Course {
  id: number
  code: string
  name: string
  instructor: string
  semester: string
  description: string
  credits: number
  progress: number
  color: string
  createdAt: string
}

export type LabStatus = 'todo' | 'in_progress' | 'review' | 'done'
export type LabPriority = 'low' | 'medium' | 'high'

export interface LabTask {
  id: number
  courseId: number
  courseName?: string
  courseCode?: string
  title: string
  description: string
  status: LabStatus
  priority: LabPriority
  dueDate: string
  score: number | null
  maxScore: number
  repoUrl: string
  submissionNotes: string
  submittedAt: string | null
  updatedAt: string
}

export interface CodeSnippet {
  id: number
  courseId: number
  courseName?: string
  title: string
  language: 'typescript' | 'vue' | 'tsx' | 'sql' | 'css'
  tags: string[]
  code: string
  authorName: string
  likes: number
  createdAt: string
}

export interface ActivityLog {
  id: number
  actorName: string
  action: string
  targetTitle: string
  createdAt: string
}

export interface AnalyticsOverview {
  totalCourses: number
  totalLabs: number
  completedLabs: number
  inProgressLabs: number
  reviewLabs: number
  todoLabs: number
  averageScore: number
  totalSnippets: number
  courseBreakdown: Array<{
    courseId: number
    code: string
    name: string
    color: string
    total: number
    done: number
    progress: number
  }>
  recentActivities: ActivityLog[]
}

export interface CrossFrameworkEvent {
  id: string
  timestamp: string
  direction: 'Vue -> React' | 'React -> Vue' | 'WebComponent'
  channel: string
  payloadSummary: string
}
