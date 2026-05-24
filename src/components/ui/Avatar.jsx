import styles from './Avatar.module.css'

const ROLE_COLORS = {
  investor:     { bg: 'rgba(124,92,252,0.15)', color: '#a78bfa' },
  entrepreneur: { bg: 'rgba(0,212,170,0.15)',  color: '#2dd4bf' },
}

export function Avatar({ initials, role, size = 'md', src }) {
  const colors = ROLE_COLORS[role] || { bg: 'var(--bg-sunken)', color: 'var(--text-secondary)' }

  return (
    <div
      className={[styles.avatar, styles[size]].join(' ')}
      style={{ background: colors.bg, color: colors.color }}
    >
      {src
        ? <img src={src} alt={initials} className={styles.img} />
        : <span className={styles.initials}>{initials}</span>
      }
    </div>
  )
}
