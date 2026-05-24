import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import styles from './Sidebar.module.css'

const NAV_ITEMS = [
  {
    section: 'Main',
    items: [
      { path: '/dashboard',  label: 'Dashboard',  icon: '⬡',  tourClass: 'tour-dashboard' },
      { path: '/calendar',   label: 'Calendar',   icon: '📅',  tourClass: 'tour-calendar' },
      { path: '/video-call', label: 'Video Call',  icon: '📹',  tourClass: 'tour-videocall' },
    ],
  },
  {
    section: 'Deals',
    items: [
      { path: '/documents',  label: 'Documents',  icon: '📄',  tourClass: 'tour-documents' },
      { path: '/payments',   label: 'Payments',   icon: '💳',  badge: '3', tourClass: 'tour-payments' },
    ],
  },
  {
    section: 'Account',
    items: [
      { path: '/security',   label: 'Security',   icon: '🔐',  tourClass: 'tour-security' },
    ],
  },
]

export function Sidebar({ collapsed, onToggle, mobileOpen }) {
  const { user, logout, switchRole } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className={[
      styles.sidebar,
      collapsed ? styles.collapsed : '',
      mobileOpen ? styles.mobileOpen : '',
    ].join(' ')}>

      {/* Logo */}
      <div className={styles.logo}>
        <div className={styles.logoMark}>NX</div>
        {!collapsed && <span className={styles.logoText}>Nexus</span>}
      </div>

      {/* Collapse toggle */}
      <button
        className={styles.collapseBtn}
        onClick={onToggle}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? '›' : '‹'}
      </button>

      {/* Role badge */}
      {user && (
        <div className={[styles.roleBadge, styles[user.role]].join(' ')}>
          <span className={styles.roleIcon}>
            {user.role === 'investor' ? '💼' : '🚀'}
          </span>
          {!collapsed && (
            <div className={styles.roleInfo}>
              <div className={styles.roleName}>{user.name}</div>
              <div className={styles.roleLabel}>{user.role}</div>
            </div>
          )}
        </div>
      )}

      {/* Nav */}
      <nav className={styles.nav}>
        {NAV_ITEMS.map(section => (
          <div key={section.section} className={styles.navSection}>
            {!collapsed && (
              <div className={styles.navSectionLabel}>{section.section}</div>
            )}
            {section.items.map(item => (
              <NavLink
  key={item.path}
  to={item.path}
  className={({ isActive }) =>
    [styles.navItem, isActive ? styles.active : '', item.tourClass || ''].join(' ')
  }
>
                <span className={styles.navIcon}>{item.icon}</span>
                {!collapsed && (
                  <>
                    <span className={styles.navLabel}>{item.label}</span>
                    {item.badge && (
                      <span className={styles.navBadge}>{item.badge}</span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer actions */}
      <div className={styles.footer}>
        <div className={styles.footerItem} onClick={switchRole} title="Switch role (dev)">
          <span className={styles.footerIcon}>🔄</span>
          {!collapsed && <span>Switch Role</span>}
        </div>
        <div className={styles.footerItem} onClick={handleLogout}>
          <span className={styles.footerIcon}>⬡</span>
          {!collapsed && <span>Logout</span>}
        </div>
      </div>
    </aside>
  )
}
