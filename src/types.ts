export type CourseCategory = 'digital_ai' | 'career_economy' | 'social_emotional'

export const CATEGORY_LABEL: Record<CourseCategory, string> = {
  digital_ai: '디지털·AI',
  career_economy: '진로·경제',
  social_emotional: '사회정서·인성',
}

export interface CurriculumItem {
  order: number
  title: string
  activity: string
  description: string
}

export interface CourseGoal {
  title: string
  description: string
}

export interface CourseSummary {
  id: number
  slug: string
  title: string
  category: CourseCategory
  category_display: string
  summary: string
  image: string | null
}

export interface CourseDetail extends CourseSummary {
  goals: CourseGoal[]
  targets: string[]
  format: string
  curriculum: CurriculumItem[]
}

export type ApplicationStatus = 'received' | 'reviewing' | 'completed'

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  received: '접수',
  reviewing: '확인중',
  completed: '완료',
}

export interface ApplicationInput {
  course: string // course slug
  name: string
  email: string
  address: string
  contact_date: string // YYYY-MM-DD
}

export interface Application extends ApplicationInput {
  id: number
  course_title: string
  status: ApplicationStatus
  status_display: string
  memo?: string
  reminder_sent_at?: string | null
  created_at: string
  updated_at?: string
}

/** 관리자 수정 폼 */
export interface AdminApplicationInput extends ApplicationInput {
  status: ApplicationStatus
  memo: string
}

export type StatusSummary = Record<ApplicationStatus | 'total', number>

export interface SheetExportResult {
  count: number
  url: string
  exported_at: string
}

export interface AdminUser {
  username: string
  email: string
}

export interface AdminApplicationQuery {
  page?: number
  page_size?: number
  status?: ApplicationStatus
  course?: string
  search?: string
}

export interface Paginated<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

/** DRF 400 응답: { field: ["메시지"] } */
export type FieldErrors = Partial<
  Record<keyof AdminApplicationInput | 'non_field_errors' | 'detail', string[]>
>
