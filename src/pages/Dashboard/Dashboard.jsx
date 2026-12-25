import { Link } from 'react-router-dom'
import { CalendarBlank, FileText, VideoCamera, Wallet } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../data/DataContext'
import { Invite } from '../../components/Invite'
import { ACTIVITY } from '../../components/layout/Topbar'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { StatCard } from '../../components/ui/StatCard'
import { ago, shortMoney } from '../../lib/format'
import styles from './Dashboard.module.css'

const ACTIONS = [
  { Icon: CalendarBlank, label: 'Ask for a meeting', path: '/calendar' },
  { Icon: VideoCamera,   label: 'Call somebody', path: '/video-call' },
  { Icon: FileText,      label: 'Upload a document', path: '/documents' },
  { Icon: Wallet,        label: 'Record a transfer', path: '/payments' },
]

const WEEK = 7 * 24 * 60 * 60 * 1000

export function Dashboard() {
  const { user } = useAuth()
  const { live, meetings, documents, payments, deals, activity, moneyIn, others, person } = useData()

  const now = Date.now()
  const coming = meetings.filter(m => new Date(m.end) > now && m.status !== 'declined')
  const thisWeek = coming.filter(m => new Date(m.start) - now < WEEK)
  const toAnswer = coming.filter(m => m.status === 'pending' && m.to === user.id)
  const toSign = documents.filter(d => d.status === 'review' && !d.signatures[user.id])
  const arrived = payments.filter(p => p.status === 'completed')
  const funding = arrived.filter(p => p.from === user.id && deals.some(d => d.id === p.to))
  const invested = [...new Set(funding.map(p => p.to))]
  const toConfirm = payments.filter(p => p.status === 'pending' && p.to === user.id)
  const round = deals.find(d => d.id === user.id)

  const stats = [
    user.role === 'entrepreneur'
      ? { label: 'Received', value: shortMoney(moneyIn), sub: toConfirm.length ? `${toConfirm.length} waiting for your answer` : 'Everything is confirmed', accent: 'brand' }
      : { label: 'Invested', value: shortMoney(funding.reduce((total, p) => total + p.amount, 0)), sub: 'Confirmed by the founders', accent: 'brand' },
    user.role === 'entrepreneur'
      ? { label: 'Raised this round', value: shortMoney(round?.raised ?? 0), sub: round ? `${Math.round(round.raised / round.goal * 100)}% of ${shortMoney(round.goal)}` : 'Open your round in Payments', accent: 'success' }
      : { label: 'Companies funded', value: invested.length, sub: invested.map(id => person(id).company).join(', ') || 'None yet', accent: 'success' },
    { label: 'Meetings this week', value: thisWeek.length, sub: toAnswer.length ? `${toAnswer.length} waiting for your answer` : thisWeek.length ? 'All answered' : 'Nothing planned' },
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

      {live && others.length === 0 && <Invite />}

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
                    <div className={styles.meetingWith}>with {person(m.from === user.id ? m.to : m.from).name}</div>
                  </div>
                  <Badge variant={m.status === 'confirmed' ? 'success' : 'warning'}>{m.status}</Badge>
                </li>
              )
            })}
          </ul>
        </Card>

        <Card title="Recent activity">
          {activity.length === 0 && <p className={styles.empty}>What you and others do shows up here.</p>}
          <ul className={styles.list}>
            {activity.slice(0, 5).map(a => {
              const { Icon } = ACTIVITY[a.type]
              return (
                <li key={a.id} className={styles.activityItem}>
                  <span className={styles.activityIcon}><Icon size={18} /></span>
                  <div>
                    <div className={styles.activityText}>{a.by === user.id ? 'You' : person(a.by).name} {a.text}</div>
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
