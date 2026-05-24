import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Card } from '../../components/ui/Card'
import { StatCard } from '../../components/ui/StatCard'
import { Badge } from '../../components/ui/Badge'
import styles from './Dashboard.module.css'

const INVESTOR_STATS = [
  { label: 'Portfolio Value',   value: '$4.2M',  trend: 12.4, sub: 'vs last quarter', accent: 'brand' },
  { label: 'Active Deals',      value: '8',      trend: 25,   sub: 'in progress',     accent: 'success' },
  { label: 'Meetings This Week',value: '5',      sub: '2 pending confirm' },
  { label: 'Docs Pending',      value: '3',      sub: 'awaiting review',  accent: 'warning' },
]

const ENTREPRENEUR_STATS = [
  { label: 'Funding Raised',    value: '$850K', trend: 34.2, sub: 'this round',       accent: 'brand' },
  { label: 'Investor Meetings', value: '12',    trend: 8,    sub: 'scheduled',        accent: 'success' },
  { label: 'Proposals Sent',    value: '6',     sub: '3 under review' },
  { label: 'Docs to Sign',      value: '2',     sub: 'urgent',                        accent: 'danger' },
]

const ACTIVITY = [
  { icon: '✅', text: 'Term sheet signed with Apex Ventures',       sub: '2 hours ago',  },
  { icon: '📅', text: 'Meeting confirmed: Seed Round Discussion',   sub: 'Tomorrow 10:00 AM' },
  { icon: '📄', text: 'NDA uploaded for TechFlow Inc.',             sub: 'Yesterday' },
  { icon: '💳', text: 'Transfer of $50,000 initiated',             sub: '2 days ago' },
  { icon: '🔔', text: 'New connection request from Sarah Mitchell', sub: '3 days ago' },
]

const MEETINGS = [
  { time: 'Mon\n9AM',  title: 'Seed Round Discussion',       with: 'Marcus Webb',     status: 'confirmed' },
  { time: 'Tue\n2PM',  title: 'Product Demo Review',         with: 'TechFlow Team',   status: 'confirmed' },
  { time: 'Wed\n11AM', title: 'Follow-up: Term Sheet',       with: 'Legal Counsel',   status: 'pending' },
  { time: 'Fri\n4PM',  title: 'Portfolio Strategy Q3',       with: 'Internal',        status: 'confirmed' },
]

const QUICK_ACTIONS = [
  { icon: '📅', label: 'Schedule Meeting', path: '/calendar' },
  { icon: '📹', label: 'Start Video Call', path: '/video-call' },
  { icon: '📄', label: 'Upload Document',  path: '/documents' },
  { icon: '💳', label: 'Send Payment',     path: '/payments' },
]

export function Dashboard() {
  const { user } = useAuth()
  if (!user) return null

  const stats = user.role === 'investor' ? INVESTOR_STATS : ENTREPRENEUR_STATS
  const hour  = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className={styles.page}>
      {/* Greeting */}
      <div className={[styles.greeting, styles[user.role]].join(' ')}>
        <div className={styles.greetingName}>{greeting}, {user.name.split(' ')[0]} 👋</div>
        <div className={styles.greetingRole}>
          {user.company}
          <span className={styles.rolePill}>{user.role}</span>
        </div>
      </div>

      {/* Stats row */}
      <div className={styles.statsGrid}>
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Content grid */}
      <div className={styles.contentGrid}>

        {/* Recent activity */}
        <Card title="Recent Activity" subtitle="Your latest updates">
          <div className={styles.activityList}>
            {ACTIVITY.map((a, i) => (
              <div key={i} className={styles.activityItem}>
                <div className={styles.activityIcon}>{a.icon}</div>
                <div>
                  <div className={styles.activityText}>{a.text}</div>
                  <div className={styles.activitySub}>{a.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming meetings */}
        <Card
          title="Upcoming Meetings"
          subtitle="This week"
          action={<Link to="/calendar" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-brand-primary)' }}>View all</Link>}
        >
          <div className={styles.meetingList}>
            {MEETINGS.map((m, i) => (
              <div key={i} className={styles.meeting}>
                <div className={styles.meetingTime}>
                  {m.time.split('\n').map((line, j) => (
                    <div key={j} className={j === 0 ? styles.meetingTimeDay : ''}>{line}</div>
                  ))}
                </div>
                <div className={styles.meetingInfo}>
                  <div className={styles.meetingTitle}>{m.title}</div>
                  <div className={styles.meetingWith}>with {m.with}</div>
                </div>
                <div className={[styles.meetingDot, styles[m.status]].join(' ')} title={m.status} />
              </div>
            ))}
          </div>
        </Card>

        {/* Quick actions */}
        <Card title="Quick Actions" className={styles.fullWidth}>
          <div className={styles.quickActions}>
            {QUICK_ACTIONS.map(a => (
              <Link key={a.path} to={a.path} className={styles.quickAction}>
                <span className={styles.quickActionIcon}>{a.icon}</span>
                <span className={styles.quickActionLabel}>{a.label}</span>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
