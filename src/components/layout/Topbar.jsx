import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, CalendarBlank, Compass, FileText, List, Moon, Sun, Wallet } from '@phosphor-icons/react'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../data/DataContext'
import { ago } from '../../lib/format'
import { Avatar } from '../ui/Avatar'
import styles from './Topbar.module.css'

const TITLES = {
  '/dashboard':  'Dashboard',
  '/calendar':   'Calendar',
  '/video-call': 'Video call',
  '/documents':  'Documents',
  '/payments':   'Payments',
  '/security':   'Security',
}

export const ACTIVITY = {
  meeting:  { Icon: CalendarBlank, path: '/calendar' },
  document: { Icon: FileText,      path: '/documents' },
  payment:  { Icon: Wallet,        path: '/payments' },
}

function Notifications() {
  const { notifications, unread, readNotifications, person } = useData()
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    const outside = event => { if (!box.current.contains(event.target)) setOpen(false) }
    const escape = event => { if (event.key === 'Escape') { setOpen(false); box.current.querySelector('button').focus() } }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape) }
  }, [open])

  const toggle = () => {
    if (open) readNotifications()
    setOpen(o => !o)
  }

  return (
    <div className={styles.notifications} ref={box}>
      <button type="button" className={styles.iconBtn} onClick={toggle} aria-expanded={open} aria-label={`Notifications, ${unread} new`}>
        <Bell size={20} />
        {unread > 0 && <span className={styles.dot}>{unread}</span>}
      </button>
      {open && (
        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <h2 className={styles.panelTitle}>Notifications</h2>
            {unread > 0 && <button type="button" className={styles.panelAction} onClick={readNotifications}>Mark as read</button>}
          </div>
          {notifications.length === 0 && <p className={styles.panelEmpty}>Nothing here yet.</p>}
          <ul>
            {notifications.slice(0, 6).map(n => {
              const { Icon, path } = ACTIVITY[n.type]
              return (
                <li key={n.id}>
                  <button type="button" className={styles.panelItem} onClick={() => { readNotifications(); setOpen(false); navigate(path) }}>
                    <Icon size={18} />
                    <span><b>{person(n.by).name}</b> {n.text}<small>{ago(n.at)}</small></span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

export function Topbar({ collapsed, pathname, menuOpen, onOpenMenu, onStartTour }) {
  const { theme, toggleTheme } = useTheme()
  const { user } = useAuth()
  const ThemeIcon = theme === 'dark' ? Sun : Moon

  return (
    <header className={[styles.topbar, collapsed ? styles.collapsed : ''].join(' ')}>
      <button type="button" className={styles.menuBtn} onClick={onOpenMenu} aria-label="Open menu" aria-expanded={menuOpen} aria-controls="sidebar">
        <List size={22} />
      </button>
      <h1 className={styles.pageTitle}>{TITLES[pathname] ?? 'Nexus'}</h1>
      <div className={styles.actions}>
        <Notifications />
        <button type="button" className={styles.iconBtn} onClick={onStartTour} aria-label="Take the tour"><Compass size={20} /></button>
        <button type="button" className={styles.iconBtn} onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}><ThemeIcon size={20} /></button>
        <div className={styles.userChip}>
          <Avatar initials={user.avatar} role={user.role} size="sm" />
          <span className={styles.userName}>{user.name.split(' ')[0]}</span>
        </div>
      </div>
    </header>
  )
}
