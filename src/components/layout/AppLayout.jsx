import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppLayout({ children, onStartTour }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(c => !c)}
        mobileOpen={mobileOpen}
      />

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 'var(--z-overlay)',
          }}
        />
      )}

      <main className={['app-main', collapsed ? 'sidebar-collapsed' : ''].join(' ')}>
        <Topbar
          collapsed={collapsed}
          pathname={pathname}
          onMobileMenu={() => setMobileOpen(o => !o)}
          onStartTour={onStartTour}
        />
        <div className="app-content">
          {children}
        </div>
      </main>
    </div>
  )
}