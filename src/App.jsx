import { lazy, Suspense, useState } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import { CallProvider } from './context/CallContext'
import { DataProvider } from './data/DataContext'
import { AppLayout } from './components/layout/AppLayout'
import { CallBar } from './components/CallBar'
import { Tour } from './components/Tour'
import { Button } from './components/ui/Button'
import { Login } from './pages/Login/Login'
import { EnterCode, FinishProfile } from './pages/Login/Steps'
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
  const [touring, setTouring] = useState(false)

  return (
    // The key gives a new person a fresh app, so nothing half filled in is left behind
    <DataProvider key={user.id}>
      <CallProvider>
        <AppLayout onStartTour={() => setTouring(true)}>
          <Suspense fallback={<p className="loading" role="status">Loading</p>}>
            <Outlet />
          </Suspense>
          {touring && <Tour onClose={() => setTouring(false)} />}
        </AppLayout>
        <CallBar />
      </CallProvider>
    </DataProvider>
  )
}

function Pages() {
  const { status, logout } = useAuth()

  if (status === 'loading') return <p className="loading" role="status">Logging you in</p>
  if (status === 'broken') {
    return (
      <div className="loading" role="alert">
        <p>Your account could not be loaded. Reload the page, or log out and try the demo.</p>
        <Button onClick={logout}>Log out</Button>
      </div>
    )
  }
  if (status === 'profile') return <FinishProfile />
  if (status === 'code') return <EnterCode />
  if (status === 'out') return <Login /> // on any address, so you land where you wanted to go

  return (
    <Routes>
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
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Pages />
      </AuthProvider>
    </ThemeProvider>
  )
}
