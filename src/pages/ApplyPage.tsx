import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { createApplication, fetchCourses } from '../api/client'
import { ErrorMessage, Loading } from '../components/Status'
import type { Application, ApplicationInput, CourseSummary, FieldErrors } from '../types'

const today = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

const EMPTY: ApplicationInput = { course: '', name: '', email: '', address: '', contact_date: '' }

export default function ApplyPage() {
  const [params, setParams] = useSearchParams()
  const [courses, setCourses] = useState<CourseSummary[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [form, setForm] = useState<ApplicationInput>({ ...EMPTY, course: params.get('course') ?? '' })
  const [agreed, setAgreed] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<Application | null>(null)

  useEffect(() => {
    fetchCourses()
      .then(setCourses)
      .catch(() => setLoadError(true))
  }, [])

  const selected = useMemo(
    () => courses?.find((c) => c.slug === form.course) ?? null,
    [courses, form.course],
  )

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    if (name === 'course') setParams({ course: value }, { replace: true })
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!agreed) {
      setErrors({ non_field_errors: ['개인정보 수집·이용에 동의해 주세요.'] })
      return
    }
    setSubmitting(true)
    setErrors({})
    try {
      setResult(await createApplication(form))
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 400) setErrors(err.response.data)
      else setErrors({ non_field_errors: ['일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'] })
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setResult(null)
    setForm({ ...EMPTY, course: form.course })
    setAgreed(false)
  }

  if (loadError) return <ErrorMessage text="교육 목록을 불러오지 못했습니다." />
  if (!courses) return <Loading />

  return (
    <section className="section apply">
      <div className="container apply__inner">
        <aside className="apply__aside">
          <p className="eyebrow eyebrow--primary">APPLY</p>
          <h1 className="apply__title">교육 신청</h1>
          <p className="apply__desc">
            신청서를 남겨주시면 <strong>연락 가능 날짜</strong>에 맞춰 담당자가 안내 메일을 보내드립니다.
          </p>
          {selected ? (
            <div className="selected-course">
              {selected.image && <img src={selected.image} alt="" />}
              <div>
                <span className={`badge badge--${selected.category}`}>{selected.category_display}</span>
                <strong>{selected.title}</strong>
                <p>{selected.summary}</p>
                <Link to={`/courses/${selected.slug}`}>커리큘럼 보기 →</Link>
              </div>
            </div>
          ) : (
            <div className="selected-course selected-course--empty">신청할 교육을 선택해 주세요.</div>
          )}
          <ol className="steps">
            <li className="steps__item steps__item--active">접수</li>
            <li className="steps__item">확인중</li>
            <li className="steps__item">완료</li>
          </ol>
        </aside>

        <div className="apply__panel">
          {result ? (
            <div className="success" role="status">
              <div className="success__icon" aria-hidden>✓</div>
              <h2>신청이 접수되었습니다</h2>
              <p>
                {result.contact_date}에 {result.email}(으)로 안내 메일을 보내드릴게요.
              </p>
              <dl className="summary">
                <div><dt>교육</dt><dd>{result.course_title}</dd></div>
                <div><dt>이름</dt><dd>{result.name}</dd></div>
                <div><dt>이메일</dt><dd>{result.email}</dd></div>
                <div><dt>주소</dt><dd>{result.address}</dd></div>
                <div><dt>연락 가능 날짜</dt><dd>{result.contact_date}</dd></div>
                <div><dt>상태</dt><dd><span className="status status--received">{result.status_display}</span></dd></div>
              </dl>
              <div className="success__actions">
                <Link to="/" className="btn btn--outline">다른 교육 둘러보기</Link>
                <button className="btn" onClick={reset}>추가 신청하기</button>
              </div>
            </div>
          ) : (
            <form className="form" onSubmit={onSubmit} noValidate={false}>
              <Field label="신청 교육" error={errors.course}>
                <select name="course" value={form.course} onChange={onChange} required>
                  <option value="" disabled>교육을 선택해 주세요</option>
                  {courses.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      [{c.category_display}] {c.title}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="이름" error={errors.name}>
                <input name="name" value={form.name} onChange={onChange} placeholder="홍길동" maxLength={50} required />
              </Field>
              <Field label="이메일" error={errors.email}>
                <input name="email" type="email" value={form.email} onChange={onChange} placeholder="hero@school.kr" required />
              </Field>
              <Field label="주소" hint="교육이 진행될 학교·기관 주소" error={errors.address}>
                <input name="address" value={form.address} onChange={onChange} placeholder="서울특별시 ○○구 ○○로 123, ○○초등학교" maxLength={255} required />
              </Field>
              <Field label="연락 가능 날짜" error={errors.contact_date}>
                <input name="contact_date" type="date" min={today()} value={form.contact_date} onChange={onChange} required />
              </Field>

              <label className="agree">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                <span>
                  [필수] 개인정보 수집·이용에 동의합니다.
                  <small>수집 항목: 이름, 이메일, 주소 · 이용 목적: 교육 상담 및 안내 · 보유 기간: 상담 종료 후 1년</small>
                </span>
              </label>

              {errors.non_field_errors && <p className="form__error">{errors.non_field_errors[0]}</p>}

              <button className="btn btn--lg btn--block" disabled={submitting}>
                {submitting ? '접수 중…' : '신청서 제출하기'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string
  hint?: string
  error?: string[]
  children: React.ReactNode
}) {
  return (
    <label className={`field ${error ? 'field--error' : ''}`}>
      <span className="field__label">
        {label}
        {hint && <small>{hint}</small>}
      </span>
      {children}
      {error && <span className="field__error">{error[0]}</span>}
    </label>
  )
}
