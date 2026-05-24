import styles from './Card.module.css'

export function Card({
  children,
  title,
  subtitle,
  action,
  accent,
  hoverable = false,
  padded = true,
  className = '',
  ...props
}) {
  const classes = [
    styles.card,
    padded ? styles.padded : '',
    hoverable ? styles.hoverable : '',
    accent ? styles[`accent-${accent}`] : '',
    className,
  ].filter(Boolean).join(' ')

  return (
    <div className={classes} {...props}>
      {(title || action) && (
        <div className={styles.header}>
          <div>
            {title && <div className={styles.title}>{title}</div>}
            {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  )
}
