import axios, { isAxiosError } from 'axios'
import type {
  AdminApplicationInput,
  AdminApplicationQuery,
  AdminUser,
  Application,
  ApplicationInput,
  CourseCategory,
  CourseDetail,
  CourseSummary,
  Paginated,
  SheetExportResult,
  StatusSummary,
} from '../types'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  // Django 세션 인증: csrftoken 쿠키 값을 X-CSRFToken 헤더로 전송
  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
})

/** 로그인이 풀렸거나 권한이 없을 때 (401/403) */
export const isAuthError = (e: unknown) =>
  isAxiosError(e) && (e.response?.status === 401 || e.response?.status === 403)

// ── 교육 ──────────────────────────────────────────
export const fetchCourses = (category?: CourseCategory) =>
  api
    .get<CourseSummary[]>('/courses/', { params: category ? { category } : undefined })
    .then((r) => r.data)

export const fetchCourse = (slug: string) =>
  api.get<CourseDetail>(`/courses/${slug}/`).then((r) => r.data)

// ── 신청 (공개) ───────────────────────────────────
export const createApplication = (data: ApplicationInput) =>
  api.post<Application>('/applications/', data).then((r) => r.data)

// ── 관리자 인증 ───────────────────────────────────
/** 로그인 상태 확인 + CSRF 쿠키 발급 */
export const fetchMe = () =>
  api.get<{ user: AdminUser | null }>('/auth/me/').then((r) => r.data.user)

export const login = (username: string, password: string) =>
  api.post<{ user: AdminUser }>('/auth/login/', { username, password }).then((r) => r.data.user)

export const logout = () => api.post('/auth/logout/')

// ── 신청 관리 (관리자) ────────────────────────────
const ADMIN = '/admin/applications/'

export const fetchAdminApplications = (query: AdminApplicationQuery) =>
  api.get<Paginated<Application>>(ADMIN, { params: query }).then((r) => r.data)

/** 상태별 건수 — 목록과 같은 검색어·교육 조건 적용 (상태 조건은 서버에서 무시) */
export const fetchStatusSummary = ({ search, course }: AdminApplicationQuery) =>
  api.get<StatusSummary>(`${ADMIN}summary/`, { params: { search, course } }).then((r) => r.data)

export const updateApplication = (id: number, data: Partial<AdminApplicationInput>) =>
  api.patch<Application>(`${ADMIN}${id}/`, data).then((r) => r.data)

export const deleteApplication = (id: number) => api.delete(`${ADMIN}${id}/`)

/** 목록과 같은 조건(상태·교육·검색)의 신청 전체를 Google 스프레드시트로 내보내기 */
export const exportToSheet = ({ status, course, search }: AdminApplicationQuery) =>
  api
    .post<SheetExportResult>(`${ADMIN}export/`, null, { params: { status, course, search } })
    .then((r) => r.data)
