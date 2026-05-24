import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AppLayout } from './components/layout/AppLayout'
import { Login } from './pages/Login/Login'
import { Dashboard } from './pages/Dashboard/Dashboard'
import { Calendar } from './pages/Calendar/Calendar'
import { VideoCall } from './pages/VideoCall/VideoCall'
import { Documents } from './pages/Documents/Documents'
import { Payments } from './pages/Payments/Payments'
import { Security } from './pages/Security/Security'

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  const { pathname } = useLocation()
  if (!isAuthenticated) return <Navigate to="/login" state={{ from: pathname }} replace />
  return children
}

function AuthenticatedApp() {
  const [showTour, setShowTour] = useState(false)
  const [tourStep, setTourStep] = useState(0)

  const TOUR_STEPS = [
    { title: '👋 Welcome to Nexus!', desc: 'Let me show you around the platform. Click Next to continue.' },
    { title: '📊 Dashboard', desc: 'See your stats, upcoming meetings, recent activity and quick actions here.' },
    { title: '📅 Calendar', desc: 'Schedule meetings, send requests, accept or decline invitations.' },
    { title: '📹 Video Call', desc: 'Start video calls with investors or entrepreneurs directly.' },
    { title: '📄 Documents', desc: 'Upload contracts, preview PDFs and e-sign agreements.' },
    { title: '💳 Payments', desc: 'Send funds, track transactions and invest in deals.' },
    { title: '🔐 Security', desc: 'Update your password, enable 2FA and manage active sessions.' },
  ]

  const currentStep = TOUR_STEPS[tourStep]

  return (
    <>
      {/* Tour overlay */}
      {showTour && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(0,0,0,0.5)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-color)',
            borderRadius: '16px',
            padding: '32px',
            maxWidth: '400px',
            width: '90%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--color-brand-primary)',
              marginBottom: '8px',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
            }}>
              Step {tourStep + 1} of {TOUR_STEPS.length}
            </div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: '20px',
              fontWeight: 800,
              color: 'var(--text-primary)',
              marginBottom: '12px',
              letterSpacing: '-0.02em',
            }}>
              {currentStep.title}
            </div>
            <div style={{
              fontSize: '14px',
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
              marginBottom: '24px',
            }}>
              {currentStep.desc}
            </div>
            {/* Progress dots */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '24px' }}>
              {TOUR_STEPS.map((_, i) => (
                <div key={i} style={{
                  width: i === tourStep ? '20px' : '6px',
                  height: '6px',
                  borderRadius: '3px',
                  background: i === tourStep ? 'var(--color-brand-primary)' : 'var(--border-color)',
                  transition: 'all 0.3s',
                }} />
              ))}
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowTour(false)}
                style={{
                  padding: '8px 16px',
                  background: 'var(--bg-sunken)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-display)',
                  fontSize: '13px',
                }}
              >
                Skip Tour
              </button>
              {tourStep < TOUR_STEPS.length - 1 ? (
                <button
                  onClick={() => setTourStep(s => s + 1)}
                  style={{
                    padding: '8px 20px',
                    background: 'linear-gradient(135deg, #7c5cfc, #00d4aa)',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  Next →
                </button>
              ) : (
                <button
                  onClick={() => { setShowTour(false); setTourStep(0) }}
                  style={{
                    padding: '8px 20px',
                    background: 'linear-gradient(135deg, #7c5cfc, #00d4aa)',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 600,
                    fontSize: '13px',
                  }}
                >
                  Finish 🎉
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <AppLayout onStartTour={() => { setTourStep(0); setShowTour(true) }}>
        <Routes>
          <Route path="/dashboard"  element={<Dashboard />} />
          <Route path="/calendar"   element={<Calendar />} />
          <Route path="/video-call" element={<VideoCall />} />
          <Route path="/documents"  element={<Documents />} />
          <Route path="/payments"   element={<Payments />} />
          <Route path="/security"   element={<Security />} />
          <Route path="*"           element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AppLayout>
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<PublicLogin />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <AuthenticatedApp />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  )
}

function PublicLogin() {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return <Login />
}
