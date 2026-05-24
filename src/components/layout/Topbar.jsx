import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { Avatar } from '../ui/Avatar'
import styles from './Topbar.module.css'

const PAGE_TITLES = {
  '/dashboard':  'Dashboard',
  '/calendar':   'Meeting Calendar',
  '/video-call': 'Video Call',
  '/documents':  'Document Chamber',
  '/payments':   'Payments & Wallet',
  '/security':   'Security Settings',
}

export function Topbar({ collapsed, onMobileMenu, pathname, onStartTour }) {
  const { theme, toggleTheme } = useTheme()
  const { user } = useAuth()
  const title = PAGE_TITLES[pathname] || 'Nexus'

  return (
    <header className={[styles.topbar, collapsed ? styles.collapsed : ''].join(' ')}>
      <button className={styles.mobileMenuBtn} onClick={onMobileMenu} aria-label="Open menu">
        ☰
      </button>

      <h1 className={styles.pageTitle}>{title}</h1>

      <div className={styles.actions}>
        <button
          className={[styles.iconBtn, styles.notifDot].join(' ')}
          aria-label="Notifications"
        >
          🔔
        </button>

        <button
  className={styles.iconBtn}
  onClick={onStartTour}
  title="Start guided tour"
  aria-label="Start tour"
>
  🗺️
</button>

<button
  className={styles.iconBtn}
  onClick={toggleTheme}
  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
>
  {theme === 'dark' ? '☀️' : '🌙'}
</button>

        <div className={styles.divider} />

        {user && (
          <div className={styles.userChip}>
            <Avatar initials={user.avatar} role={user.role} size="sm" />
            <span className={styles.userName}>{user.name.split(' ')[0]}</span>
          </div>
        )}
      </div>
    </header>
  )
}
