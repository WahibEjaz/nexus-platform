import styles from './StatCard.module.css'

export function StatCard({ label, value, sub, trend, icon, accent }) {
  const trendUp = trend > 0
  return (
    <div className={[styles.card, accent ? styles[`accent-${accent}`] : ''].join(' ')}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        {icon && <span className={styles.icon}>{icon}</span>}
      </div>
      <div className={styles.value}>{value}</div>
      <div className={styles.bottom}>
        {trend !== undefined && (
          <span className={[styles.trend, trendUp ? styles.up : styles.down].join(' ')}>
            {trendUp ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
        {sub && <span className={styles.sub}>{sub}</span>}
      </div>
    </div>
  )
}
