import { lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { RequireAuth } from './auth/RequireAuth'
import { AppLayout } from './layouts/AppLayout'
import Home from './pages/Home'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Styleguide from './pages/Styleguide'
import TutorDetail from './pages/TutorDetail'
import Tutors from './pages/Tutors'

// student-app pages load on demand (the dashboard pulls in the chart library)
const Dashboard = lazy(() => import('./pages/app/Dashboard'))
const Lessons = lazy(() => import('./pages/app/Lessons'))
const Calendar = lazy(() => import('./pages/app/Calendar'))
const Resources = lazy(() => import('./pages/app/Resources'))
const TutorPanel = lazy(() => import('./pages/app/TutorPanel'))

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tutors" element={<Tutors />} />
        <Route path="/tutors/:id" element={<TutorDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/styleguide" element={<Styleguide />} />
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="lessons" element={<Lessons />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="resources" element={<Resources />} />
          <Route
            path="tutor"
            element={
              <RequireAuth role="tutor">
                <TutorPanel />
              </RequireAuth>
            }
          />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
