import { Link } from 'react-router-dom'
import { CalendarBlank, FileText, VideoCamera, Wallet } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../data/DataContext'
import { ACTIVITY } from '../../components/layout/Topbar'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { StatCard } from '../../components/ui/StatCard'
import { ago, shortMoney } from '../../lib/format'
import styles from './Dashboard.module.css'

const ACTIONS = [
  { Icon: CalendarBlank, label: 'Ask for a meeting', path: '/calendar' },
  { Icon: VideoCamera,   label: 'Start a video call', path: '/video-call' },
  { Icon: FileText,      label: 'Upload a document', path: '/documents' },
  { Icon: Wallet,        label: 'Send a payment', path: '/payments' },
]

const WEEK = 7 * 24 * 60 * 60 * 1000

export function Dashboard() {
  const { user } = useAuth()
  const { meetings, documents, payments, deals, activity, balance } = useData()

  const now = Date.now()
  const coming = meetings.filter(m => new Date(m.end) > now && m.status !== 'declined')
  const thisWeek = coming.filter(m => new Date(m.start) - now < WEEK)
  const toAnswer = coming.filter(m => m.status === 'pending' && m.to === user.name)
  const toSign = documents.filter(d => d.status === 'review' && !d.signatures[user.name])
  const invested = new Set(payments.filter(p => p.from === user.company && deals.some(d => d.company === p.to)).map(p => p.to))
  const round = deals.find(d => d.company === user.company)

  const stats = [
    { label: 'Wallet balance', value: shortMoney(balance), sub: user.company, accent: 'brand' },
    round
      ? { label: 'Raised this round', value: shortMoney(round.raised), sub: `${Math.round(round.raised / round.ask * 100)}% of ${shortMoney(round.ask)}`, accent: 'success' }
      : { label: 'Companies funded', value: invested.size, sub: [...invested].join(', '), accent: 'success' },
    { label: 'Meetings this week', value: thisWeek.length, sub: toAnswer.length ? `${toAnswer.length} waiting for your answer` : 'All answered' },
    { label: 'Documents to sign', value: toSign.length, sub: toSign.length ? 'Waiting for you' : 'Nothing to sign', accent: 'warning' },
  ]

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <>
      <div className={styles.greeting}>
        <p className={styles.greetingName}>{greeting}, {user.name.split(' ')[0]}</p>
        <div className={styles.greetingRole}>{user.company} <Badge variant={user.role}>{user.role}</Badge></div>
      </div>

      <div className={styles.statsGrid}>
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      <div className={styles.contentGrid}>
        <Card title="Coming up" action={<Link to="/calendar">Open calendar</Link>}>
          {coming.length === 0 && <p className={styles.empty}>No meetings planned.</p>}
          <ul className={styles.list}>
            {coming.slice(0, 4).map(m => {
              const start = new Date(m.start)
              return (
                <li key={m.id} className={styles.meeting}>
                  <div className={styles.meetingTime}>
                    <b>{start.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' })}</b>
                    {start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                  </div>
                  <div className={styles.meetingInfo}>
                    <div className={styles.meetingTitle}>{m.title}</div>
                    <div className={styles.meetingWith}>with {m.from === user.name ? m.to : m.from}</div>
                  </div>
                  <Badge variant={m.status === 'confirmed' ? 'success' : 'warning'}>{m.status}</Badge>
                </li>
              )
            })}
          </ul>
        </Card>

        <Card title="Recent activity">
          <ul className={styles.list}>
            {activity.slice(0, 5).map(a => {
              const { Icon } = ACTIVITY[a.type]
              return (
                <li key={a.id} className={styles.activityItem}>
                  <span className={styles.activityIcon}><Icon size={18} /></span>
                  <div>
                    <div className={styles.activityText}>{a.by === user.name ? 'You' : a.by} {a.text}</div>
                    <div className={styles.activitySub}>{ago(a.at)}</div>
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>

        <Card title="Quick actions" className={styles.fullWidth}>
          <div className={styles.quickActions}>
            {ACTIONS.map(({ Icon, label, path }) => (
              <Link key={path} to={path} className={styles.quickAction}>
                <Icon size={26} weight="duotone" />
                {label}
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}
