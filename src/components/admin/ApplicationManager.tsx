import { useCallback, useEffect, useState } from 'react'
import { isAxiosError } from 'axios'
import {
  deleteApplication,
  exportToSheet,
  fetchAdminApplications,
  fetchCourses,
  fetchStatusSummary,
  isAuthError,
  logout,
  updateApplication,
} from '../../api/client'
import {
  STATUS_LABEL,
  type AdminApplicationQuery,
  type AdminUser,
  type Application,
  type ApplicationStatus,
  type CourseSummary,
  type Paginated,
  type StatusSummary,
} from '../../types'
import ApplicationFormModal from './ApplicationFormModal'
import { formatDate, formatDateTime } from './format'
import Modal from './Modal'

const PAGE_SIZE_OPTIONS = [10, 20, 30] // 백엔드 허용 최대 100
const DEFAULT_PAGE_SIZE = 20
const STATUSES = Object.keys(STATUS_LABEL) as ApplicationStatus[]

interface Props {
  user: AdminUser
  onSignedOut: () => void
}

export default function ApplicationManager({ user, onSignedOut }: Props) {
  // 페이지당 건수는 항상 프론트에서 지정해서 요청
  const [query, setQuery] = useState<AdminApplicationQuery>({ page: 1, page_size: DEFAULT_PAGE_SIZE })
  const [searchInput, setSearchInput] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  // 응답에 요청 키를 같이 저장 → 현재 키와 다르면 로딩 중
  const requestKey = JSON.stringify(query) + reloadKey
  const [result, setResult] = useState<{ key: string; data?: Paginated<Application>; error?: boolean }>()
  const loading = result?.key !== requestKey

  const [summary, setSummary] = useState<StatusSummary>()
  const [courses, setCourses] = useState<CourseSummary[]>([])
  const [editing, setEditing] = useState<Application | null>(null)
  const [deleting, setDeleting] = useState<Application | null>(null)
  const [toast, setToast] = useState('')
  const [toastLink, setToastLink] = useState<string>()
  const [exporting, setExporting] = useState(false)

  /** 세션 만료/권한 없음이면 로그인 화면으로 */
  const handleAuthError = useCallback(
    (e: unknown) => {
      if (!isAuthError(e)) return false
      onSignedOut()
      return true
    },
    [onSignedOut],
  )

  // 목록 (필터/페이지/새로고침 변경 시)
  useEffect(() => {
    let ignore = false
    const key = requestKey
    Promise.all([fetchAdminApplications(query), fetchStatusSummary(query)])
      .then(([data, s]) => {
        if (ignore) return
        setResult({ key, data })
        setSummary(s)
      })
      .catch((e) => {
        if (ignore || handleAuthError(e)) return
        // 마지막 페이지의 마지막 건을 삭제하는 등으로 페이지가 사라지면 이전 페이지로
        if (isAxiosError(e) && e.response?.status === 404 && (query.page ?? 1) > 1) {
          setQuery((q) => ({ ...q, page: (q.page ?? 1) - 1 }))
          return
        }
        setResult({ key, error: true })
      })
    return () => {
      ignore = true
    }
  }, [query, requestKey, handleAuthError])

  // 교육 목록 (필터, 수정 폼용)
  useEffect(() => {
    fetchCourses().then(setCourses).catch(() => {})
  }, [])

  // 검색어 입력 0.3초 후 반영
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery((q) => (q.search ?? '') === searchInput.trim() ? q : { ...q, search: searchInput.trim() || undefined, page: 1 })
    }, 300)
    return () => clearTimeout(t)
  }, [searchInput])

  useEffect(() => {
    if (!toast) return
    // 링크가 있는 알림은 누를 시간을 주기 위해 더 오래 표시
    const t = setTimeout(() => {
      setToast('')
      setToastLink(undefined)
    }, toastLink ? 7000 : 2500)
    return () => clearTimeout(t)
  }, [toast, toastLink])

  const exportSheet = async () => {
    setExporting(true)
    try {
      const res = await exportToSheet(query)
      setToastLink(res.url)
      setToast(`현재 조건의 신청 ${res.count}건을 스프레드시트로 내보냈습니다.`)
    } catch (e) {
      if (handleAuthError(e)) return
      const detail = isAxiosError(e) ? e.response?.data?.detail : undefined
      setToastLink(undefined)
      setToast(typeof detail === 'string' ? detail : '스프레드시트 내보내기에 실패했습니다.')
    } finally {
      setExporting(false)
    }
  }

  const reload = (message?: string) => {
    setReloadKey((k) => k + 1)
    if (message) setToast(message)
  }

  const setFilter = (patch: Partial<AdminApplicationQuery>) => setQuery((q) => ({ ...q, ...patch, page: 1 }))

  const changeStatus = async (a: Application, status: ApplicationStatus) => {
    try {
      await updateApplication(a.id, { status })
      reload()
    } catch (e) {
      if (!handleAuthError(e)) setToast('상태 변경에 실패했습니다.')
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return
    try {
      await deleteApplication(deleting.id)
      setEditing(null)
      reload(`${deleting.name}님의 신청을 삭제했습니다.`)
    } catch (e) {
      if (!handleAuthError(e)) setToast('삭제에 실패했습니다.')
    } finally {
      setDeleting(null)
    }
  }

  const signOut = async () => {
    await logout().catch(() => {})
    onSignedOut()
  }

  const data = result?.data
  const pageSize = query.page_size ?? DEFAULT_PAGE_SIZE
  const totalPages = data ? Math.max(1, Math.ceil(data.count / pageSize)) : 1
  const page = query.page ?? 1

  return (
    <section className="section admin">
      <div className="container">
        <div className="admin__head">
          <div>
            <p className="eyebrow eyebrow--primary">ADMIN</p>
            <h1 className="admin__title">신청 관리</h1>
          </div>
          <div className="admin__user">
            <span><strong>{user.username}</strong>님</span>
            <button className="btn btn--outline btn--sm" onClick={signOut}>로그아웃</button>
          </div>
        </div>

        {/* 상태별 건수 (클릭 시 필터) */}
        <div className="stat-cards">
          <button
            className={`stat-card ${!query.status ? 'stat-card--active' : ''}`}
            onClick={() => setFilter({ status: undefined })}
          >
            <span>전체</span>
            <strong>{summary?.total ?? '-'}</strong>
          </button>
          {STATUSES.map((s) => (
            <button
              key={s}
              className={`stat-card stat-card--${s} ${query.status === s ? 'stat-card--active' : ''}`}
              onClick={() => setFilter({ status: s })}
            >
              <span>{STATUS_LABEL[s]}</span>
              <strong>{summary?.[s] ?? '-'}</strong>
            </button>
          ))}
        </div>

        <div className="toolbar">
          <input
            className="toolbar__search"
            type="search"
            placeholder="이름, 이메일, 주소 검색"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <select
            className="toolbar__select"
            value={query.course ?? ''}
            onChange={(e) => setFilter({ course: e.target.value || undefined })}
          >
            <option value="">모든 교육</option>
            {courses.map((c) => (
              <option key={c.slug} value={c.slug}>{c.title}</option>
            ))}
          </select>
          <button
            className="btn btn--outline"
            onClick={exportSheet}
            disabled={exporting}
            title="현재 검색·필터 조건의 신청 전체를 Google 스프레드시트에 내보냅니다 (페이지 무관)"
          >
            {exporting ? '내보내는 중…' : '스프레드시트 내보내기'}
          </button>
        </div>

        {result?.error ? (
          <div className="state state--error">
            <p>목록을 불러오지 못했습니다.</p>
            <button className="btn btn--outline btn--sm" onClick={() => reload()}>다시 시도</button>
          </div>
        ) : (
          <div className={`table-wrap ${loading ? 'is-loading' : ''}`}>
            <table className="table">
              <thead>
                <tr>
                  <th>신청일시</th>
                  <th>이름</th>
                  <th>이메일</th>
                  <th>교육</th>
                  <th>연락 가능일</th>
                  <th>상태</th>
                  <th aria-label="관리" />
                </tr>
              </thead>
              <tbody>
                {data?.results.map((a) => (
                  <tr key={a.id}>
                    <td className="nowrap muted">{formatDateTime(a.created_at)}</td>
                    <td className="nowrap">
                      <button className="link" onClick={() => setEditing(a)}>
                        {a.name}
                      </button>
                    </td>
                    <td>{a.email}</td>
                    <td className="nowrap">{a.course_title}</td>
                    <td className="nowrap">{formatDate(a.contact_date)}</td>
                    <td>
                      <select
                        className={`status-select status-select--${a.status}`}
                        value={a.status}
                        onChange={(e) => changeStatus(a, e.target.value as ApplicationStatus)}
                        aria-label={`${a.name} 상태 변경`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="actions">
                        <button className="btn btn--outline btn--sm" onClick={() => setEditing(a)}>
                          수정
                        </button>
                        <button className="btn btn--danger-outline btn--sm" onClick={() => setDeleting(a)}>
                          삭제
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {data && data.results.length === 0 && (
                  <tr>
                    <td colSpan={7} className="table__empty">
                      {query.status || query.search || query.course ? '조건에 맞는 신청이 없습니다.' : '아직 접수된 신청이 없습니다.'}
                    </td>
                  </tr>
                )}
                {!data && (
                  <tr>
                    <td colSpan={7} className="table__empty">불러오는 중…</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {data && data.count > 0 && (
          <div className="pagination">
            <div className="pagination__info">
              <span className="muted">총 {data.count}건</span>
              <select
                className="toolbar__select pagination__size"
                value={pageSize}
                onChange={(e) => setFilter({ page_size: Number(e.target.value) })}
                aria-label="페이지당 표시 개수"
              >
                {PAGE_SIZE_OPTIONS.map((n) => (
                  <option key={n} value={n}>{n}개씩 보기</option>
                ))}
              </select>
            </div>
            <div className="pagination__nav">
              <button className="btn btn--outline btn--sm" disabled={!data.previous} onClick={() => setQuery((q) => ({ ...q, page: page - 1 }))}>
                이전
              </button>
              <span>{page} / {totalPages}</span>
              <button className="btn btn--outline btn--sm" disabled={!data.next} onClick={() => setQuery((q) => ({ ...q, page: page + 1 }))}>
                다음
              </button>
            </div>
          </div>
        )}
      </div>

      {editing && (
        <ApplicationFormModal
          key={editing.id}
          application={editing}
          courses={courses}
          onClose={() => setEditing(null)}
          onSaved={(msg) => {
            setEditing(null)
            reload(msg)
          }}
          onDelete={setDeleting}
          onAuthError={handleAuthError}
        />
      )}

      {deleting && (
        <Modal
          title="신청 삭제"
          size="sm"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <span className="spacer" />
              <button className="btn btn--outline" onClick={() => setDeleting(null)}>취소</button>
              <button className="btn btn--danger" onClick={confirmDelete}>삭제</button>
            </>
          }
        >
          <p>
            <strong>{deleting.name}</strong>님의 <strong>{deleting.course_title}</strong> 신청을 삭제할까요?
            <br />
            <span className="muted">삭제한 신청은 되돌릴 수 없습니다.</span>
          </p>
        </Modal>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
          {toastLink && (
            <a className="toast__link" href={toastLink} target="_blank" rel="noopener noreferrer">
              시트 열기
            </a>
          )}
        </div>
      )}
    </section>
  )
}
