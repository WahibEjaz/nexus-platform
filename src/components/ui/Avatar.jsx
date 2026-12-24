import styles from './Avatar.module.css'

const ROLE_COLORS = {
  investor:     { bg: 'var(--color-investor-light)', color: 'var(--color-investor-text)' },
  entrepreneur: { bg: 'var(--color-entrepreneur-light)', color: 'var(--color-entrepreneur-text)' },
}

export function Avatar({ initials, role, size = 'md' }) {
  const colors = ROLE_COLORS[role] || { bg: 'var(--bg-sunken)', color: 'var(--text-secondary)' }

  return (
    <div
      aria-hidden="true"
      className={[styles.avatar, styles[size]].join(' ')}
      style={{ background: colors.bg, color: colors.color }}
    >
      {initials}
    </div>
  )
}
