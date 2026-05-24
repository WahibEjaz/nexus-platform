import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import styles from './Login.module.css'

const FEATURES = [
  { icon: '📅', title: 'Smart Scheduling', desc: 'Calendar-based meeting requests with instant availability sync.' },
  { icon: '📹', title: 'Video Collaboration', desc: 'Built-in video calls — no third-party apps needed.' },
  { icon: '📄', title: 'Deal Chamber', desc: 'Upload, review, and e-sign agreements in one secure place.' },
  { icon: '💳', title: 'Funding Flows', desc: 'Simulate investments and track transaction history live.' },
]

export function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 600)) // mock delay
    const result = login({ email, password })
    setLoading(false)
    if (result.success) {
      navigate('/dashboard')
    } else {
      setError(result.error)
    }
  }

  const quickLogin = (role) => {
    const creds = {
      investor:     { email: 'investor@nexus.com', password: 'password123' },
      entrepreneur: { email: 'founder@nexus.com',  password: 'password123' },
    }
    const result = login(creds[role])
    if (result.success) navigate('/dashboard')
  }

  return (
    <div className={styles.page}>
      {/* Left — form */}
      <div className={styles.left}>
        <div className={styles.logoArea}>
          <div className={styles.logoMark}>NX</div>
          <span className={styles.logoText}>Nexus</span>
        </div>

        <div className={styles.form}>
          <h1 className={styles.heading}>Welcome back</h1>
          <p className={styles.subheading}>
            Sign in to your Nexus account to continue building connections.
          </p>

          {error && <div className={styles.errorBanner}>⚠️ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className={styles.fields}>
              <Input
                label="Email address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                iconLeft="✉️"
              />
              <Input
                label="Password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            <div className={styles.forgotLink}>Forgot password?</div>

            <div style={{ marginTop: 'var(--space-5)' }}>
              <Button type="submit" full loading={loading}>
                Sign in to Nexus
              </Button>
            </div>
          </form>

          <div className={styles.divider}>or quick access (dev)</div>

          <div className={styles.quickLogin}>
            <button
              type="button"
              className={[styles.quickBtn, styles.investor].join(' ')}
              onClick={() => quickLogin('investor')}
            >
              <span>💼</span>
              <span>Sign in as</span>
              <span className={styles.quickBtnRole}>Investor</span>
            </button>
            <button
              type="button"
              className={[styles.quickBtn, styles.entrepreneur].join(' ')}
              onClick={() => quickLogin('entrepreneur')}
            >
              <span>🚀</span>
              <span>Sign in as</span>
              <span className={styles.quickBtnRole}>Entrepreneur</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right — branding */}
      <div className={styles.right}>
        <div className={styles.rightBg} />
        <div className={styles.rightContent}>
          <div className={styles.rightTag}>Investor × Entrepreneur Platform</div>
          <h2 className={styles.rightHeading}>
            Where capital meets innovation
          </h2>
          <p className={styles.rightDesc}>
            Nexus brings investors and entrepreneurs together with smart tools for scheduling, deal review, and collaborative growth.
          </p>
          <div className={styles.features}>
            {FEATURES.map(f => (
              <div key={f.title} className={styles.feature}>
                <span className={styles.featureIcon}>{f.icon}</span>
                <div>
                  <div className={styles.featureTitle}>{f.title}</div>
                  <div className={styles.featureDesc}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
