import { Link, NavLink } from 'react-router-dom'

export default function Header() {
  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="logo" aria-label="어썸스쿨 홈">
          <span className="logo__mark">A</span>
          <span className="logo__text">AWESOME SCHOOL</span>
        </Link>
        <nav className="nav">
          <a href="/#programs" className="nav__link">프로그램</a>
          <NavLink to="/manage" className="nav__link">신청 관리</NavLink>
          <Link to="/apply" className="btn btn--sm">교육 신청</Link>
        </nav>
      </div>
    </header>
  )
}
