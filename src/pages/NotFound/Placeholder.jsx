import styles from './Placeholder.module.css'
import { Button } from '@/components/ui/Button'
import { useNavigate } from 'react-router-dom'

export function PlaceholderPage({ title, icon, week, milestone, description }) {
  const navigate = useNavigate()
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.icon}>{icon}</div>
        <div className={styles.tag}>{week} · {milestone}</div>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.desc}>{description}</p>
        <div className={styles.badge}>🚧 Coming in {week}</div>
        <Button variant="secondary" onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </Button>
      </div>
    </div>
  )
}
