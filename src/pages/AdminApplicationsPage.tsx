import { useCallback, useEffect, useState } from 'react'
import { fetchMe } from '../api/client'
import AdminLogin from '../components/admin/AdminLogin'
import ApplicationManager from '../components/admin/ApplicationManager'
import { ErrorMessage, Loading } from '../components/Status'
import type { AdminUser } from '../types'

/**
 * /manage — 관리자 전용
 *   미로그인 → 로그인 화면, 로그인(staff) → 신청 관리 화면
 */
export default function AdminApplicationsPage() {
  // undefined: 확인 중, null: 미로그인
  const [user, setUser] = useState<AdminUser | null | undefined>(undefined)
  const [error, setError] = useState(false)
  const signedOut = useCallback(() => setUser(null), [])

  useEffect(() => {
    fetchMe()
      .then(setUser)
      .catch(() => setError(true))
  }, [])

  if (error) return <ErrorMessage text="서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요." />
  if (user === undefined) return <Loading />
  if (user === null) return <AdminLogin onSuccess={setUser} />

  return <ApplicationManager user={user} onSignedOut={signedOut} />
}
