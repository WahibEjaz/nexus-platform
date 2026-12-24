import { lazy, Suspense, useState } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import { DataProvider } from './data/DataContext'
import { AppLayout } from './components/layout/AppLayout'
import { Tour } from './components/Tour'
import { Login } from './pages/Login/Login'
import { Dashboard } from './pages/Dashboard/Dashboard'

// These pages load when they are opened, so the first visit stays light
const page = (load, name) => lazy(() => load().then(module => ({ default: module[name] })))
const Calendar  = page(() => import('./pages/Calendar/Calendar'), 'Calendar')
const VideoCall = page(() => import('./pages/VideoCall/VideoCall'), 'VideoCall')
const Documents = page(() => import('./pages/Documents/Documents'), 'Documents')
const Payments  = page(() => import('./pages/Payments/Payments'), 'Payments')
const Security  = page(() => import('./pages/Security/Security'), 'Security')

function SignedIn() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [touring, setTouring] = useState(false)

  if (!user) return <Navigate to="/login" state={{ from: pathname }} replace />

  return (
    <AppLayout onStartTour={() => setTouring(true)}>
      <Suspense fallback={<p className="loading" role="status">Loading</p>}>
        {/* A new role gets a fresh page, so nothing half filled in is left behind */}
        <Outlet key={user.id} />
      </Suspense>
      {touring && <Tour onClose={() => setTouring(false)} />}
    </AppLayout>
  )
}

function LoginPage() {
  const { user } = useAuth()
  const { state } = useLocation()
  return user ? <Navigate to={state?.from ?? '/dashboard'} replace /> : <Login />
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<SignedIn />}>
              <Route path="/dashboard"  element={<Dashboard />} />
              <Route path="/calendar"   element={<Calendar />} />
              <Route path="/video-call" element={<VideoCall />} />
              <Route path="/documents"  element={<Documents />} />
              <Route path="/payments"   element={<Payments />} />
              <Route path="/security"   element={<Security />} />
              <Route path="*"           element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Routes>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
