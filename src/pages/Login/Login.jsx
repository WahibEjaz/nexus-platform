import { useState } from 'react'
import { Briefcase, CalendarBlank, FileText, RocketLaunch, VideoCamera, Wallet } from '@phosphor-icons/react'
import { DEMO } from '../../config'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { explain } from './errors'
import { RolePicker } from './RolePicker'
import styles from './Login.module.css'

const FEATURES = [
  { Icon: CalendarBlank, title: 'Plan meetings',    text: 'Ask for a time, and the other side accepts or declines.' },
  { Icon: VideoCamera,   title: 'Talk on video',    text: 'Call each other and share your screen, inside the app.' },
  { Icon: FileText,      title: 'Sign documents',   text: 'Upload a PDF, sign it together and download the signed copy.' },
  { Icon: Wallet,        title: 'Follow the round', text: 'See who paid what, and how full every round is.' },
]

export function Login() {
  const { signIn, signUp, sendReset, startDemo } = useAuth()
  const [mode, setMode] = useState('login') // login, signup or forgot
  const [form, setForm] = useState({ name: '', company: '', role: 'investor', email: '', password: '' })
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const set = event => setForm(f => ({ ...f, [event.target.name]: event.target.value }))
  const open = next => { setMode(next); setError(''); setNote('') }

  const submit = async event => {
    event.preventDefault()
    setError('')
    setNote('')
    setBusy(true)
    const details = { ...form, email: form.email.trim(), name: form.name.trim(), company: form.company.trim() }
    try {
      if (mode === 'login') await signIn(details)
      if (mode === 'signup') await signUp(details)
      if (mode === 'forgot') { await sendReset(details.email); setNote('If that email has an account, a link to choose a new password is on its way.') }
    } catch (problem) { setError(explain(problem)) }
    setBusy(false)
  }

  const words = {
    login:  { title: 'Log in to Nexus', button: 'Log in' },
    signup: { title: 'Create your account', button: 'Create account' },
    forgot: { title: 'Forgot your password?', button: 'Send me a link' },
  }[mode]

  return (
    <main className={styles.page}>
      <div className={styles.left}>
        <div className={styles.form}>
          <div className={styles.logoArea}>
            <div className={styles.logoMark}>NX</div>
            <span className={styles.logoText}>Nexus</span>
          </div>

          <h1 className={styles.heading}>{words.title}</h1>
          <p className={styles.subheading}>
            {mode === 'login' && <>New here? <button type="button" className={styles.link} onClick={() => open('signup')}>Create an account</button></>}
            {mode === 'signup' && <>Already have one? <button type="button" className={styles.link} onClick={() => open('login')}>Log in</button></>}
            {mode === 'forgot' && <>We email you a link. <button type="button" className={styles.link} onClick={() => open('login')}>Back to log in</button></>}
          </p>

          <form className={styles.fields} onSubmit={submit} key={mode}>
            {error && <p className={styles.errorBanner} role="alert">{error}</p>}
            {note && <p className={styles.noteBanner} role="status">{note}</p>}
            {mode === 'signup' && (
              <>
                <RolePicker value={form.role} onChange={set} />
                <Input label="Your name" name="name" autoComplete="name" value={form.name} onChange={set} maxLength={60} required />
                <Input label="Company" name="company" autoComplete="organization" value={form.company} onChange={set} maxLength={60} required
                  hint="Other members see your name, company and role. They never see your email." />
              </>
            )}
            <Input label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={set} required />
            {mode !== 'forgot' && (
              <Input label="Password" name="password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={form.password} onChange={set}
                minLength={mode === 'signup' ? 8 : undefined} hint={mode === 'signup' ? 'At least 8 characters' : undefined} required />
            )}
            <Button type="submit" full disabled={busy}>{busy ? 'One moment' : words.button}</Button>
            {mode === 'login' && <button type="button" className={styles.link} onClick={() => open('forgot')}>Forgot your password?</button>}
          </form>

          {DEMO && mode === 'login' && (
            <section className={styles.demo} aria-label="Demo account">
              <p><b>Demo account</b> Sample members and deals, saved only in your browser.</p>
              <div className={styles.quickLogin}>
                <button type="button" className={[styles.quickBtn, styles.investor].join(' ')} onClick={() => startDemo('investor')}><Briefcase size={19} weight="duotone" />Investor</button>
                <button type="button" className={[styles.quickBtn, styles.entrepreneur].join(' ')} onClick={() => startDemo('entrepreneur')}><RocketLaunch size={19} weight="duotone" />Founder</button>
              </div>
            </section>
          )}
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
