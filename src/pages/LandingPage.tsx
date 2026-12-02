import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchCourses } from '../api/client'
import CourseCard from '../components/CourseCard'
import { ErrorMessage, Loading } from '../components/Status'
import { CATEGORY_LABEL, type CourseCategory, type CourseSummary } from '../types'

const TABS: { value: CourseCategory | 'all'; label: string }[] = [
  { value: 'all', label: '전체' },
  ...(Object.entries(CATEGORY_LABEL) as [CourseCategory, string][]).map(([value, label]) => ({
    value,
    label,
  })),
]

const STATS = [
  { value: '4,000+', label: '참여 학교·기관' },
  { value: '50만+', label: '누적 참여 학생' },
  { value: '100+', label: '교육 콘텐츠' },
]

const FEATURES = [
  { icon: '🧭', title: '경험 중심', text: '게임·시뮬레이션·프로젝트로 직접 해보며 배웁니다.' },
  { icon: '🙋', title: '학생 주도', text: '청소년이 스스로 문제를 발견하고 해결하는 배움의 주체가 됩니다.' },
  { icon: '🏫', title: '찾아가는 수업', text: '전문 강사가 전국 어디든 학교로 직접 찾아갑니다.' },
]

export default function LandingPage() {
  const [category, setCategory] = useState<CourseCategory | 'all'>('all')
  const [reloadKey, setReloadKey] = useState(0)
  const [courses, setCourses] = useState<CourseSummary[]>([]) // 마지막으로 받은 목록 (탭 전환 중에도 유지)
  const [heroImages, setHeroImages] = useState<string[]>([])

  // 응답에 요청 키를 같이 저장 → 현재 키와 다르면 로딩 중
  const requestKey = `${category}:${reloadKey}`
  const [result, setResult] = useState<{ key: string; error?: boolean }>()
  const loading = result?.key !== requestKey
  const error = !loading && !!result?.error
  const load = () => setReloadKey((k) => k + 1)

  // 탭 변경 시 Ajax로 목록만 다시 불러옴 (페이지 일부 갱신)
  useEffect(() => {
    let ignore = false
    fetchCourses(category === 'all' ? undefined : category)
      .then((data) => {
        if (ignore) return
        setCourses(data)
        setResult({ key: requestKey })
        if (category === 'all') {
          setHeroImages(data.map((c) => c.image).filter((v): v is string => !!v).slice(0, 3))
        }
      })
      .catch(() => !ignore && setResult({ key: requestKey, error: true }))
    return () => {
      ignore = true
    }
  }, [category, requestKey])

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">청소년 미래역량 교육 · 찾아가는 교육</p>
            <h1 className="hero__title">
              <span className="hero__line"><em>경험</em>이 중심이 되는 교육,</span>
              <br />
              <span className="hero__line">청소년 <em>배움의 주체</em>가 되는 교육</span>
            </h1>
            <p className="hero__sub">
              어썸스쿨은 모든 청소년이 자신만의 가능성을 발현할 수 있도록 돕습니다.
            </p>
            <div className="hero__actions">
              <a href="#programs" className="btn btn--light">프로그램 둘러보기</a>
              <Link to="/apply" className="btn btn--ghost">교육 신청하기</Link>
            </div>
          </div>
          <div className="hero__visual" aria-hidden>
            {heroImages.map((src, i) => (
              <img key={src} src={src} alt="" className={`hero__char hero__char--${i}`} />
            ))}
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="container stats__inner">
          {STATS.map((s) => (
            <div key={s.label} className="stat">
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="programs">
        <div className="container">
          <div className="section__head">
            <p className="eyebrow eyebrow--primary">PROGRAMS</p>
            <h2 className="section__title">찾아가는 교육 프로그램</h2>
            <p className="section__desc">
              초등학생부터 고등학생까지, 발달 단계에 맞춘 프로젝트형·참여형 수업을 만나보세요.
            </p>
          </div>

          <div className="tabs" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.value}
                role="tab"
                aria-selected={category === t.value}
                className={`tab ${category === t.value ? 'tab--active' : ''}`}
                onClick={() => setCategory(t.value)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {error ? (
            <ErrorMessage text="프로그램 목록을 불러오지 못했습니다." onRetry={load} />
          ) : loading && courses.length === 0 ? (
            <Loading />
          ) : (
            <div className={`grid ${loading ? 'is-loading' : ''}`}>
              {courses.map((c) => (
                <CourseCard key={c.id} course={c} />
              ))}
              {!loading && courses.length === 0 && (
                <p className="empty">해당 분야의 모집 중인 프로그램이 없습니다.</p>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="section section--soft">
        <div className="container">
          <div className="section__head">
            <p className="eyebrow eyebrow--primary">WHY AWESOME SCHOOL</p>
            <h2 className="section__title">어썸스쿨 수업은 이렇게 달라요</h2>
          </div>
          <div className="features">
            {FEATURES.map((f) => (
              <div key={f.title} className="feature">
                <span className="feature__icon" aria-hidden>{f.icon}</span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band__inner">
          <div>
            <h2>우리 학교에도 히어로가 찾아갑니다</h2>
            <p>신청서를 남겨주시면 연락 가능한 날짜에 맞춰 담당자가 안내드립니다.</p>
          </div>
          <Link to="/apply" className="btn btn--light btn--lg">교육 신청하기</Link>
        </div>
      </section>
    </>
  )
}
