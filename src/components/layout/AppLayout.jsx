import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppLayout({ children, onStartTour }) {
  const [collapsed, setCollapsed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  // Moving to another page closes the menu on phones
  useEffect(() => { setMenuOpen(false); window.scrollTo(0, 0) }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const close = event => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menuOpen])

  return (
    <>
      <Sidebar
        collapsed={collapsed && !menuOpen}
        onToggle={() => setCollapsed(c => !c)}
        menuOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
      <main className={['app-main', collapsed ? 'sidebar-collapsed' : ''].join(' ')}>
        <Topbar collapsed={collapsed} pathname={pathname} menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} onStartTour={onStartTour} />
        <div className="app-content">{children}</div>
      </main>
    </>
  )
}
