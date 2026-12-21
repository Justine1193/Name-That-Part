// App.jsx — the page map. Each <Route> connects a URL to a page component.
//   /                the start page
//   /learn/frontend  /learn/api  /learn/backend  /learn/database  /learn/hosting
//   /quiz
//   /extension       download the browser extension
import { Route, Routes, useLocation } from 'react-router'
import { useEffect } from 'react'
import Layout from './components/layout/Layout.jsx'
import LayerPage from './pages/LayerPage.jsx'
import QuizPage from './pages/QuizPage.jsx'
import HomePage from './pages/HomePage.jsx'
import ExtensionPage from './pages/ExtensionPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="learn/:layer" element={<LayerPage />} />
          <Route path="quiz" element={<QuizPage />} />
          <Route path="extension" element={<ExtensionPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  )
}
