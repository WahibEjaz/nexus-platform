import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { useAuth } from '../../context/AuthContext'
import styles from './Security.module.css'

const getStrength = (password) => {
  let score = 0
  if (password.length >= 8)  score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  return score
}

const STRENGTH_LABELS = ['', 'Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong']
const STRENGTH_COLORS = ['', '#ef4444', '#f59e0b', '#f59e0b', '#10b981', '#10b981']

export function Security() {
  const { user } = useAuth()

  // Password
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' })
  const [pwSuccess, setPwSuccess] = useState(false)
  const strength = getStrength(passwords.new)

  // 2FA
  const [twoFAStep, setTwoFAStep]   = useState('off') // off | setup | verify | on
  const [otp, setOtp]               = useState(['', '', '', '', '', ''])
  const [otpError, setOtpError]     = useState(false)

  // Sessions
  const [sessions] = useState([
    { id: '1', device: 'Chrome on Windows',  location: 'Lahore, PK',    current: true,  time: 'Now' },
    { id: '2', device: 'Safari on iPhone',   location: 'Karachi, PK',   current: false, time: '2 hours ago' },
    { id: '3', device: 'Firefox on MacOS',   location: 'Dubai, UAE',    current: false, time: 'Yesterday' },
  ])

  const handlePasswordSave = async () => {
    if (passwords.new !== passwords.confirm || passwords.new.length < 8) return
    await new Promise(r => setTimeout(r, 800))
    setPwSuccess(true)
    setPasswords({ current: '', new: '', confirm: '' })
    setTimeout(() => setPwSuccess(false), 3000)
  }

  const handleOtpChange = (index, value) => {
    if (!/^\d*$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus()
    }
  }

  const handleOtpVerify = () => {
    const code = otp.join('')
    if (code === '123456' || code.length === 6) {
      setTwoFAStep('on')
      setOtpError(false)
    } else {
      setOtpError(true)
    }
  }

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus()
    }
  }

  return (
    <div className={styles.page}>

      {/* Role access banner */}
      <div className={[styles.roleBanner, styles[user?.role]].join(' ')}>
        <div className={styles.roleBannerIcon}>{user?.role === 'investor' ? '💼' : '🚀'}</div>
        <div>
          <div className={styles.roleBannerTitle}>
            {user?.role === 'investor' ? 'Investor Dashboard Access' : 'Entrepreneur Dashboard Access'}
          </div>
          <div className={styles.roleBannerSub}>
            Your account has <strong>{user?.role}</strong> level permissions.
            {user?.role === 'investor'
              ? ' You can view all deals, send funds, and manage portfolio.'
              : ' You can submit proposals, upload documents, and request meetings.'}
          </div>
        </div>
        <Badge variant={user?.role === 'investor' ? 'investor' : 'entrepreneur'}>
          {user?.role}
        </Badge>
      </div>

      <div className={styles.grid}>

        {/* Password section */}
        <Card title="Change Password" subtitle="Keep your account secure">
          {pwSuccess && (
            <div className={styles.successBanner}>✅ Password updated successfully!</div>
          )}
          <div className={styles.formGroup}>
            <label className={styles.label}>Current Password</label>
            <input
              className={styles.input}
              type="password"
              placeholder="Enter current password"
              value={passwords.current}
              onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>New Password</label>
            <input
              className={styles.input}
              type="password"
              placeholder="Enter new password"
              value={passwords.new}
              onChange={e => setPasswords(p => ({ ...p, new: e.target.value }))}
            />
            {/* Strength meter */}
            {passwords.new.length > 0 && (
              <div className={styles.strengthMeter}>
                <div className={styles.strengthBars}>
                  {[1,2,3,4,5].map(i => (
                    <div
                      key={i}
                      className={styles.strengthBar}
                      style={{ background: i <= strength ? STRENGTH_COLORS[strength] : 'var(--bg-sunken)' }}
                    />
                  ))}
                </div>
                <span className={styles.strengthLabel} style={{ color: STRENGTH_COLORS[strength] }}>
                  {STRENGTH_LABELS[strength]}
                </span>
              </div>
            )}
            <div className={styles.passwordHints}>
              <span className={passwords.new.length >= 8 ? styles.hintMet : styles.hint}>✓ At least 8 characters</span>
              <span className={/[A-Z]/.test(passwords.new) ? styles.hintMet : styles.hint}>✓ One uppercase letter</span>
              <span className={/[0-9]/.test(passwords.new) ? styles.hintMet : styles.hint}>✓ One number</span>
              <span className={/[^A-Za-z0-9]/.test(passwords.new) ? styles.hintMet : styles.hint}>✓ One special character</span>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Confirm New Password</label>
            <input
              className={styles.input}
              type="password"
              placeholder="Confirm new password"
              value={passwords.confirm}
              onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))}
            />
            {passwords.confirm && passwords.new !== passwords.confirm && (
              <span className={styles.errorMsg}>Passwords do not match</span>
            )}
          </div>

          <Button
            full
            onClick={handlePasswordSave}
            disabled={passwords.new !== passwords.confirm || strength < 2}
          >
            Update Password
          </Button>
        </Card>

        {/* 2FA section */}
        <Card title="Two-Factor Authentication" subtitle="Add an extra layer of security">
          {twoFAStep === 'off' && (
            <div className={styles.twoFAOff}>
              <div className={styles.twoFAIcon}>🔐</div>
              <div className={styles.twoFADesc}>
                2FA is currently <strong>disabled</strong>. Enable it to protect your account with a one-time password.
              </div>
              <Button onClick={() => setTwoFAStep('setup')}>Enable 2FA</Button>
            </div>
          )}

          {twoFAStep === 'setup' && (
            <div className={styles.twoFASetup}>
              <div className={styles.qrCode}>
                <div className={styles.qrInner}>
                  <div className={styles.qrGrid}>
                    {Array(64).fill(0).map((_, i) => (
                      <div key={i} className={styles.qrCell} style={{ background: Math.random() > 0.5 ? '#7c5cfc' : 'transparent' }} />
                    ))}
                  </div>
                </div>
              </div>
              <p className={styles.twoFADesc}>
                Scan this QR code with your authenticator app (Google Authenticator, Authy), then enter the 6-digit code below.
              </p>
              <Button onClick={() => setTwoFAStep('verify')}>I've scanned the code</Button>
            </div>
          )}

          {twoFAStep === 'verify' && (
            <div className={styles.twoFAVerify}>
              <div className={styles.twoFADesc}>Enter the 6-digit code from your authenticator app:</div>
              <div className={styles.otpRow}>
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    id={`otp-${i}`}
                    className={[styles.otpInput, otpError ? styles.otpError : ''].join(' ')}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => handleOtpKeyDown(i, e)}
                  />
                ))}
              </div>
              {otpError && <div className={styles.errorMsg}>Invalid code. Try: 123456</div>}
              <div className={styles.otpActions}>
                <Button variant="secondary" onClick={() => setTwoFAStep('setup')}>Back</Button>
                <Button onClick={handleOtpVerify}>Verify Code</Button>
              </div>
            </div>
          )}

          {twoFAStep === 'on' && (
            <div className={styles.twoFAOn}>
              <div className={styles.twoFAIcon}>✅</div>
              <div className={styles.twoFADesc}>
                2FA is <strong>enabled</strong>. Your account is protected.
              </div>
              <Button variant="danger" onClick={() => { setTwoFAStep('off'); setOtp(['','','','','','']) }}>
                Disable 2FA
              </Button>
            </div>
          )}
        </Card>

        {/* Active sessions */}
        <Card title="Active Sessions" subtitle="Devices logged into your account" className={styles.fullWidth}>
          <div className={styles.sessionList}>
            {sessions.map(session => (
              <div key={session.id} className={styles.sessionRow}>
                <div className={styles.sessionIcon}>
                  {session.device.includes('iPhone') ? '📱' : '💻'}
                </div>
                <div className={styles.sessionInfo}>
                  <div className={styles.sessionDevice}>
                    {session.device}
                    {session.current && <Badge variant="success" size="sm">Current</Badge>}
                  </div>
                  <div className={styles.sessionMeta}>{session.location} · {session.time}</div>
                </div>
                {!session.current && (
                  <Button variant="danger" size="sm">Revoke</Button>
                )}
              </div>
            ))}
          </div>
        </Card>

      </div>
    </div>
  )
}