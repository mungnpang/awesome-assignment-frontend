import { useState, type FormEvent } from 'react'
import { isAxiosError } from 'axios'
import { login } from '../../api/client'
import type { AdminUser } from '../../types'

export default function AdminLogin({ onSuccess }: { onSuccess: (user: AdminUser) => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      onSuccess(await login(username, password))
    } catch (err) {
      const detail = isAxiosError(err) ? err.response?.data?.detail : undefined
      setError(typeof detail === 'string' ? detail : '로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.')
      setPassword('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="section login">
      <form className="login__card" onSubmit={onSubmit}>
        <div className="login__icon" aria-hidden>🔒</div>
        <h1 className="login__title">관리자 로그인</h1>
        <p className="login__desc">신청 관리는 관리자 계정으로만 이용할 수 있습니다.</p>

        <label className="field">
          <span className="field__label">아이디</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            autoFocus
            required
          />
        </label>
        <label className="field">
          <span className="field__label">비밀번호</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {error && <p className="form__error" role="alert">{error}</p>}

        <button className="btn btn--lg btn--block" disabled={submitting}>
          {submitting ? '로그인 중…' : '로그인'}
        </button>
      </form>
    </section>
  )
}
