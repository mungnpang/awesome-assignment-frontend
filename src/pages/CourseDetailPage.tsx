import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { fetchCourse } from '../api/client'
import { ErrorMessage, Loading } from '../components/Status'
import type { CourseDetail } from '../types'
import NotFoundPage from './NotFoundPage'

export default function CourseDetailPage() {
  const { slug = '' } = useParams()
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = `${slug}:${reloadKey}`
  // 응답에 요청 키를 같이 저장 → 다른 교육으로 이동하면 이전 응답은 무시
  const [result, setResult] = useState<{ key: string; course?: CourseDetail; error?: 'notfound' | 'error' }>()

  useEffect(() => {
    let ignore = false
    fetchCourse(slug)
      .then((course) => !ignore && setResult({ key: requestKey, course }))
      .catch((e) => {
        if (ignore) return
        setResult({ key: requestKey, error: isAxiosError(e) && e.response?.status === 404 ? 'notfound' : 'error' })
      })
    return () => {
      ignore = true
    }
  }, [slug, requestKey])

  const current = result?.key === requestKey ? result : undefined
  if (current?.error === 'notfound') return <NotFoundPage />
  if (current?.error) {
    return <ErrorMessage text="교육 정보를 불러오지 못했습니다." onRetry={() => setReloadKey((k) => k + 1)} />
  }
  const course = current?.course
  if (!course) return <Loading />

  const applyUrl = `/apply?course=${course.slug}`

  return (
    <>
      <section className="detail-hero">
        <div className="container detail-hero__inner">
          <div className="detail-hero__copy">
            <nav className="breadcrumb">
              <Link to="/">홈</Link> / <a href="/#programs">프로그램</a> / <span>{course.title}</span>
            </nav>
            <span className={`badge badge--${course.category}`}>{course.category_display}</span>
            <h1 className="detail-hero__title">{course.title}</h1>
            <p className="detail-hero__summary">{course.summary}</p>
            <dl className="meta">
              <div>
                <dt>수업 형태</dt>
                <dd>{course.format}</dd>
              </div>
              <div>
                <dt>커리큘럼</dt>
                <dd>{course.curriculum.length}교시 기준</dd>
              </div>
            </dl>
            <Link to={applyUrl} className="btn btn--lg">교육 신청하기</Link>
          </div>
          {course.image && (
            <div className="detail-hero__visual">
              <img src={course.image} alt={`${course.title} 캐릭터`} />
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section__title section__title--left">교육 목표</h2>
          <div className="goals">
            {course.goals.map((g, i) => (
              <div key={g.title} className="goal">
                <span className="goal__num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{g.title}</h3>
                <p>{g.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--soft">
        <div className="container">
          <h2 className="section__title section__title--left">이런 학생에게 추천해요</h2>
          <ul className="checklist">
            {course.targets.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section__title section__title--left">커리큘럼</h2>
          <ol className="timeline">
            {course.curriculum.map((item) => (
              <li key={item.order} className="timeline__item">
                <span className="timeline__order">{item.order}교시</span>
                <div className="timeline__body">
                  <h3>{item.title}</h3>
                  {item.activity && <span className="chip">{item.activity}</span>}
                  <p>{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="sticky-cta">
        <span>{course.title}</span>
        <Link to={applyUrl} className="btn btn--sm">신청하기</Link>
      </div>
    </>
  )
}
