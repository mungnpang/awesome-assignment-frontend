import { Link } from 'react-router-dom'
import type { CourseSummary } from '../types'

export default function CourseCard({ course }: { course: CourseSummary }) {
  return (
    <Link to={`/courses/${course.slug}`} className="card">
      <div className="card__thumb">
        {course.image && <img src={course.image} alt="" loading="lazy" />}
      </div>
      <div className="card__body">
        <span className={`badge badge--${course.category}`}>{course.category_display}</span>
        <h3 className="card__title">{course.title}</h3>
        <p className="card__summary">{course.summary}</p>
        <span className="card__more">자세히 보기 →</span>
      </div>
    </Link>
  )
}
