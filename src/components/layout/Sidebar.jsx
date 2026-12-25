import { NavLink } from 'react-router-dom'
import {
  ArrowCounterClockwise, Briefcase, CalendarBlank, CaretLeft, CaretRight, FileText, RocketLaunch, ShieldCheck,
  SignOut, SquaresFour, Swap, VideoCamera, Wallet,
} from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../data/DataContext'
import styles from './Sidebar.module.css'

const SECTIONS = [
  { name: 'Main', items: [
    { path: '/dashboard',  label: 'Dashboard',  Icon: SquaresFour },
    { path: '/calendar',   label: 'Calendar',   Icon: CalendarBlank },
    { path: '/video-call', label: 'Video Call', Icon: VideoCamera },
  ] },
  { name: 'Deals', items: [
    { path: '/documents',  label: 'Documents',  Icon: FileText },
    { path: '/payments',   label: 'Payments',   Icon: Wallet },
  ] },
  { name: 'Account', items: [
    { path: '/security',   label: 'Security',   Icon: ShieldCheck },
  ] },
]

export function Sidebar({ collapsed, onToggle, menuOpen, onClose }) {
  const { user, isDemo, logout, switchRole } = useAuth()
  const { meetings, documents, payments, reset } = useData()

  // How many things are waiting for this person
  const waiting = {
    '/calendar': meetings.filter(m => m.status === 'pending' && m.to === user.id).length,
    '/payments': payments.filter(p => p.status === 'pending' && p.to === user.id).length,
    '/documents': documents.filter(d => d.status === 'review' && !d.signatures[user.id]).length,
  }

  const RoleIcon = user.role === 'investor' ? Briefcase : RocketLaunch
  const Caret = collapsed ? CaretRight : CaretLeft

  return (
    <>
      {menuOpen && <div className={styles.shade} onClick={onClose} />}
      <aside id="sidebar" className={[styles.sidebar, collapsed ? styles.collapsed : '', menuOpen ? styles.open : ''].join(' ')}>
        <div className={styles.logo}>
          <div className={styles.logoMark}>NX</div>
          {!collapsed && <span className={styles.logoText}>Nexus</span>}
        </div>

        <button type="button" className={styles.collapseBtn} onClick={onToggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          <Caret size={12} weight="bold" />
        </button>

        <div className={[styles.roleBadge, styles[user.role]].join(' ')}>
          <RoleIcon size={20} weight="duotone" className={styles.roleIcon} />
          {!collapsed && (
            <div className={styles.roleInfo}>
              <div className={styles.roleName}>{user.name}</div>
              <div className={styles.roleLabel}>{isDemo ? `${user.role}, demo` : user.company}</div>
            </div>
          )}
        </div>

        <nav className={styles.nav} aria-label="Main">
          {SECTIONS.map(section => (
            <div key={section.name} className={styles.navSection}>
              {!collapsed && <div className={styles.navSectionLabel}>{section.name}</div>}
              {section.items.map(({ path, label, Icon }) => (
                <NavLink key={path} to={path} title={collapsed ? label : undefined}
                  className={({ isActive }) => [styles.navItem, isActive ? styles.active : ''].join(' ')}>
                  <Icon size={20} className={styles.navIcon} aria-hidden="true" />
                  <span className={collapsed ? styles.hidden : styles.navLabel}>{label}</span>
                  {waiting[path] > 0 && !collapsed && (
                    <span className={styles.navBadge}>{waiting[path]}<span className={styles.hidden}> waiting for you</span></span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className={styles.footer}>
          {[
            ...(isDemo ? [
              { label: 'Switch role', Icon: Swap, onClick: switchRole },
              { label: 'Reset the demo', Icon: ArrowCounterClockwise, onClick: reset },
            ] : []),
            { label: isDemo ? 'Leave the demo' : 'Log out', Icon: SignOut, onClick: logout },
          ].map(({ label, Icon, onClick }) => (
            <button key={label} type="button" className={styles.navItem} title={collapsed ? label : undefined} onClick={() => { onClick(); onClose() }}>
              <Icon size={20} className={styles.navIcon} aria-hidden="true" />
              <span className={collapsed ? styles.hidden : styles.navLabel}>{label}</span>
            </button>
          ))}
        </div>
      </aside>
    </>
  )
}
