import { useState, type ChangeEvent, type FormEvent } from 'react'
import { isAxiosError } from 'axios'
import { updateApplication } from '../../api/client'
import {
  STATUS_LABEL,
  type AdminApplicationInput,
  type Application,
  type ApplicationStatus,
  type CourseSummary,
  type FieldErrors,
} from '../../types'
import { formatDateTime } from './format'
import Modal from './Modal'

interface Props {
  application: Application
  courses: CourseSummary[]
  onClose: () => void
  onSaved: (message: string) => void
  onDelete: (application: Application) => void
  onAuthError: (e: unknown) => boolean
}

const toForm = (a: Application): AdminApplicationInput => ({
  course: a.course,
  name: a.name,
  email: a.email,
  address: a.address,
  contact_date: a.contact_date,
  status: a.status,
  memo: a.memo ?? '',
})

export default function ApplicationFormModal({
  application,
  courses,
  onClose,
  onSaved,
  onDelete,
  onAuthError,
}: Props) {
  const [form, setForm] = useState<AdminApplicationInput>(() => toForm(application))
  const [errors, setErrors] = useState<FieldErrors>({})
  const [saving, setSaving] = useState(false)

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setErrors({})
    try {
      await updateApplication(application.id, form)
      onSaved(`${form.name}님의 신청을 수정했습니다.`)
    } catch (err) {
      if (onAuthError(err)) return
      if (isAxiosError(err) && err.response?.status === 400) setErrors(err.response.data)
      else setErrors({ non_field_errors: ['저장에 실패했습니다. 잠시 후 다시 시도해 주세요.'] })
    } finally {
      setSaving(false)
    }
  }

  const err = (name: keyof FieldErrors) =>
    errors[name] && <span className="field__error">{errors[name]![0]}</span>

  return (
    <Modal
      title="신청 상세 · 수정"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn--danger-outline" onClick={() => onDelete(application)}>
            삭제
          </button>
          <span className="spacer" />
          <button type="button" className="btn btn--outline" onClick={onClose}>취소</button>
          <button type="submit" form="application-form" className="btn" disabled={saving}>
            {saving ? '저장 중…' : '저장'}
          </button>
        </>
      }
    >
      <dl className="meta-row">
        <div><dt>신청일시</dt><dd>{formatDateTime(application.created_at)}</dd></div>
        <div><dt>안내 메일</dt><dd>{application.reminder_sent_at ? formatDateTime(application.reminder_sent_at) : '미발송'}</dd></div>
      </dl>

      <form id="application-form" className="form form--grid" onSubmit={onSubmit}>
        <label className={`field field--full ${errors.course ? 'field--error' : ''}`}>
          <span className="field__label">교육</span>
          <select name="course" value={form.course} onChange={onChange} required>
            <option value="" disabled>교육을 선택해 주세요</option>
            {courses.map((c) => (
              <option key={c.slug} value={c.slug}>[{c.category_display}] {c.title}</option>
            ))}
          </select>
          {err('course')}
        </label>

        <label className={`field ${errors.name ? 'field--error' : ''}`}>
          <span className="field__label">이름</span>
          <input name="name" value={form.name} onChange={onChange} maxLength={50} required />
          {err('name')}
        </label>
        <label className={`field ${errors.email ? 'field--error' : ''}`}>
          <span className="field__label">이메일</span>
          <input name="email" type="email" value={form.email} onChange={onChange} required />
          {err('email')}
        </label>
        <label className={`field field--full ${errors.address ? 'field--error' : ''}`}>
          <span className="field__label">주소</span>
          <input name="address" value={form.address} onChange={onChange} maxLength={255} required />
          {err('address')}
        </label>
        <label className={`field ${errors.contact_date ? 'field--error' : ''}`}>
          <span className="field__label">연락 가능 날짜</span>
          <input name="contact_date" type="date" value={form.contact_date} onChange={onChange} required />
          {err('contact_date')}
        </label>
        <label className={`field ${errors.status ? 'field--error' : ''}`}>
          <span className="field__label">상태</span>
          <select name="status" value={form.status} onChange={onChange}>
            {(Object.entries(STATUS_LABEL) as [ApplicationStatus, string][]).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          {err('status')}
        </label>
        <label className="field field--full">
          <span className="field__label">관리자 메모 <small>신청자에게 노출되지 않습니다</small></span>
          <textarea name="memo" value={form.memo} onChange={onChange} rows={3} placeholder="상담 내용, 특이사항 등" />
        </label>

        {(errors.non_field_errors || errors.detail) && (
          <p className="form__error field--full">{(errors.non_field_errors ?? errors.detail)![0]}</p>
        )}
      </form>
    </Modal>
  )
}
