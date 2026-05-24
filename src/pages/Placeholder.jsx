import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useNavigate } from 'react-router-dom'

const MILESTONE_MAP = {
  '/calendar':   { icon: '📅', label: 'M2', title: 'Meeting Scheduling Calendar',    week: 'Week 1', hint: 'Integrate FullCalendar with availability slots & meeting requests.' },
  '/video-call': { icon: '📹', label: 'M3', title: 'Video Calling Section',          week: 'Week 2', hint: 'WebRTC-powered video calls with audio/video toggle controls.' },
  '/documents':  { icon: '📄', label: 'M4', title: 'Document Processing Chamber',    week: 'Week 2', hint: 'PDF upload, preview, e-signature pad, and status labels.' },
  '/payments':   { icon: '💳', label: 'M5', title: 'Payment Section',                week: 'Week 3', hint: 'Stripe-style UI with wallet, transactions, and deal funding flow.' },
  '/security':   { icon: '🔐', label: 'M6', title: 'Security & Access Control',      week: 'Week 3', hint: 'Password strength meter, 2FA OTP mockup, role-based UI guards.' },
}

export function Placeholder({ path }) {
  const navigate = useNavigate()
  const info = MILESTONE_MAP[path] || { icon: '🔧', label: 'TBD', title: 'Coming soon', week: '', hint: '' }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div style={{ textAlign: 'center', maxWidth: 400 }}>
        <div style={{ fontSize: 56, marginBottom: 'var(--space-4)' }}>{info.icon}</div>

        <div style={{
          fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase',
          letterSpacing: '0.1em', color: 'var(--color-brand-primary)', marginBottom: 'var(--space-2)'
        }}>
          {info.label} — {info.week}
        </div>

        <h2 style={{
          fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)',
          fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)',
          marginBottom: 'var(--space-3)'
        }}>
          {info.title}
        </h2>

        <p style={{
          fontSize: 'var(--text-sm)', color: 'var(--text-secondary)',
          lineHeight: 'var(--leading-relaxed)', marginBottom: 'var(--space-6)'
        }}>
          {info.hint}
          <br /><br />
          This section will be built in an upcoming milestone. The foundation and routing are ready!
        </p>

        <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center' }}>
          <Button variant="secondary" onClick={() => navigate(-1)}>← Go back</Button>
          <Button onClick={() => navigate('/dashboard')}>Dashboard</Button>
        </div>
      </div>
    </div>
  )
}
