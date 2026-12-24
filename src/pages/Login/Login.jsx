import { useState } from 'react'
import { Briefcase, CalendarBlank, FileText, RocketLaunch, VideoCamera, Wallet } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { DEMO_PASSWORD, USERS } from '../../data/seed'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import styles from './Login.module.css'

const FEATURES = [
  { Icon: CalendarBlank, title: 'Plan meetings',   text: 'Ask for a time, and the other side accepts or declines.' },
  { Icon: VideoCamera,   title: 'Join video calls', text: 'Camera, microphone and screen sharing, inside the app.' },
  { Icon: FileText,      title: 'Sign documents',  text: 'Upload a PDF, draw a signature and download the signed copy.' },
  { Icon: Wallet,        title: 'Follow the money', text: 'Fund a deal and watch the round fill up.' },
]

export function Login() {
  const { login, loginAs } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [failed, setFailed] = useState(false)

  const submit = event => {
    event.preventDefault()
    setFailed(!login({ email, password }))
  }

  return (
    <main className={styles.page}>
      <div className={styles.left}>
        <div className={styles.form}>
          <div className={styles.logoArea}>
            <div className={styles.logoMark}>NX</div>
            <span className={styles.logoText}>Nexus</span>
          </div>

          <h1 className={styles.heading}>Try it as either side</h1>
          <p className={styles.subheading}>This is a demo with sample data. Pick a role and click anything, you can reset it later.</p>

          <div className={styles.quickLogin}>
            <button type="button" className={[styles.quickBtn, styles.investor].join(' ')} onClick={() => loginAs('investor')}>
              <Briefcase size={26} weight="duotone" />
              <b>Investor</b>
              <span>Fund deals, sign terms</span>
            </button>
            <button type="button" className={[styles.quickBtn, styles.entrepreneur].join(' ')} onClick={() => loginAs('entrepreneur')}>
              <RocketLaunch size={26} weight="duotone" />
              <b>Entrepreneur</b>
              <span>Raise money, meet investors</span>
            </button>
          </div>

          <div className={styles.divider}>or use the login form</div>

          <form className={styles.fields} onSubmit={submit}>
            {failed && (
              <p className={styles.errorBanner} role="alert">
                That does not match a demo account. Use {USERS[0].email} or {USERS[1].email} with the password {DEMO_PASSWORD}.
              </p>
            )}
            <Input label="Email" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required
              hint={failed ? undefined : `For example ${USERS[0].email}`} />
            <Input label="Password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required
              hint={failed ? undefined : `The demo password is ${DEMO_PASSWORD}`} />
            <Button type="submit" full>Sign in</Button>
          </form>
        </div>
      </div>

      <div className={styles.right}>
        <div className={styles.rightContent}>
          <h2 className={styles.rightHeading}>Where capital meets innovation</h2>
          <p className={styles.rightDesc}>Investors and founders often run a deal across emails, calls and spreadsheets. Nexus puts it in one place.</p>
          <ul className={styles.features}>
            {FEATURES.map(({ Icon, title, text }) => (
              <li key={title} className={styles.feature}>
                <Icon size={24} weight="duotone" className={styles.featureIcon} />
                <div>
                  <div className={styles.featureTitle}>{title}</div>
                  <div className={styles.featureDesc}>{text}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  )
}
