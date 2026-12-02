import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Footer from './components/Footer'
import Header from './components/Header'
import AdminApplicationsPage from './pages/AdminApplicationsPage'
import ApplyPage from './pages/ApplyPage'
import CourseDetailPage from './pages/CourseDetailPage'
import LandingPage from './pages/LandingPage'
import NotFoundPage from './pages/NotFoundPage'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/courses/:slug" element={<CourseDetailPage />} />
          <Route path="/apply" element={<ApplyPage />} />
          <Route path="/manage" element={<AdminApplicationsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
