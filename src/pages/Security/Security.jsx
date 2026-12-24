import { useEffect, useState } from 'react'
import { Briefcase, Check, CheckCircle, Desktop, DeviceMobile, RocketLaunch, ShieldCheck, ShieldWarning } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { DEMO_PASSWORD } from '../../data/seed'
import { createSecret, isRightCode, setupLink } from '../../lib/totp'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field } from '../../components/ui/Field'
import { Input } from '../../components/ui/Input'
import styles from './Security.module.css'

const RULES = [
  ['At least 8 characters', p => p.length >= 8],
  ['One capital letter', p => /[A-Z]/.test(p)],
  ['One number', p => /\d/.test(p)],
  ['One symbol', p => /[^A-Za-z0-9]/.test(p)],
]

function Password() {
  const { user } = useAuth()
  const [form, setForm] = useState({ current: '', next: '', again: '' })
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(false)
  const set = name => event => { setDone(false); setErrors({}); setForm(f => ({ ...f, [name]: event.target.value })) }

  const submit = event => {
    event.preventDefault()
    const wrong = {}
    if (form.current !== DEMO_PASSWORD) wrong.current = `The demo password is ${DEMO_PASSWORD}`
    if (!RULES.every(([, passes]) => passes(form.next))) wrong.next = 'This does not meet every rule yet'
    if (form.next !== form.again) wrong.again = 'The two passwords are different'
    setErrors(wrong)
    if (Object.keys(wrong).length) return
    setForm({ current: '', next: '', again: '' })
    setDone(true)
  }

  return (
    <Card title="Change password">
      <form className={styles.form} onSubmit={submit}>
        <input type="hidden" name="username" value={user.email} autoComplete="username" />
        <Input label="Current password" type="password" autoComplete="off" value={form.current} onChange={set('current')} error={errors.current} />
        <div>
          <Input label="New password" type="password" autoComplete="off" value={form.next} onChange={set('next')} error={errors.next} />
          <ul className={styles.rules}>
            {RULES.map(([text, passes]) => {
              const met = passes(form.next)
              return <li key={text} className={met ? styles.met : ''}><Check size={14} weight="bold" /> {text}<span className={styles.hidden}>{met ? ', done' : ', not yet'}</span></li>
            })}
          </ul>
        </div>
        <Input label="New password again" type="password" autoComplete="off" value={form.again} onChange={set('again')} error={errors.again} />
        <Button type="submit" full>Change password</Button>
        <p role="status" className={styles.note}>
          {done && 'That password passes. This demo does not store passwords, so the old one still works.'}
        </p>
      </form>
    </Card>
  )
}

function TwoStep() {
  const { user } = useAuth()
  const key = `nexus-2fa-${user.id}`
  const [step, setStep] = useState(() => { try { return localStorage.getItem(key) ? 'on' : 'off' } catch { return 'off' } })
  const [secret, setSecret] = useState('')
  const [picture, setPicture] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!secret) return
    import('qrcode').then(({ default: QR }) => QR.toDataURL(setupLink(secret, user.email), { margin: 1, width: 360 })).then(setPicture)
  }, [secret, user])

  const turn = on => {
    try { if (on) localStorage.setItem(key, 'yes'); else localStorage.removeItem(key) } catch { /* storage is off */ }
    setStep(on ? 'on' : 'off')
    setSecret('')
    setPicture('')
    setCode('')
    setError('')
  }

  const verify = async event => {
    event.preventDefault()
    if (await isRightCode(secret, code)) turn(true)
    else setError('That code is not right. Enter the one your app shows now')
  }

  return (
    <Card title="Two-step login" action={<Badge variant={step === 'on' ? 'success' : 'default'}>{step === 'on' ? 'On' : 'Off'}</Badge>}>
      {step === 'off' && (
        <div className={styles.twoFA}>
          <ShieldWarning size={52} weight="duotone" />
          <p>Ask for a code from your phone as well as the password. You can try it with a real app, like Google Authenticator.</p>
          <Button onClick={() => { setSecret(createSecret()); setStep('setup') }}>Set it up</Button>
        </div>
      )}
      {step === 'setup' && (
        <form className={styles.twoFA} onSubmit={verify}>
          <p>Scan this with an authenticator app, then enter the 6 digits it shows.</p>
          {picture ? <img src={picture} width="180" height="180" alt="QR code for your authenticator app" /> : <div className={styles.qrWait} />}
          <p className={styles.secret}>Or type this key: <code>{secret.match(/.{4}/g)?.join(' ')}</code></p>
          <Field label="6-digit code" error={error}>
            {p => <input {...p} className={`${p.className} ${styles.code}`} inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required value={code}
              onChange={e => { setError(''); setCode(e.target.value.replace(/\D/g, '')) }} />}
          </Field>
          <div className={styles.buttons}>
            <Button variant="secondary" onClick={() => turn(false)}>Cancel</Button>
            <Button type="submit">Turn on</Button>
          </div>
        </form>
      )}
      {step === 'on' && (
        <div className={styles.twoFA}>
          <ShieldCheck size={52} weight="duotone" className={styles.good} />
          <p>Your code was right, so two-step login is on. The demo login does not ask for it.</p>
          <Button variant="secondary" onClick={() => turn(false)}>Turn off</Button>
        </div>
      )}
    </Card>
  )
}

function thisDevice() {
  const agent = navigator.userAgent
  const browser = /Edg\//.test(agent) ? 'Edge' : /Firefox\//.test(agent) ? 'Firefox' : /Chrome\//.test(agent) ? 'Chrome' : /Safari\//.test(agent) ? 'Safari' : 'Browser'
  const system = /Android/.test(agent) ? 'Android' : /iPhone|iPad/.test(agent) ? 'iPhone or iPad' : /Windows/.test(agent) ? 'Windows' : /Mac/.test(agent) ? 'Mac' : 'Linux'
  return { id: 'here', name: `${browser} on ${system}`, detail: 'Active now', phone: /Android|iPhone/.test(agent), current: true }
}

function Sessions() {
  const [sessions, setSessions] = useState(() => [
    thisDevice(),
    { id: 's2', name: 'Safari on iPhone', detail: 'Karachi, 2 hours ago', phone: true },
    { id: 's3', name: 'Firefox on Mac', detail: 'Dubai, yesterday' },
  ])
  const [message, setMessage] = useState('')

  return (
    <Card title="Where you are logged in" className={styles.fullWidth}>
      <ul className={styles.sessionList}>
        {sessions.map(s => (
          <li key={s.id} className={styles.sessionRow}>
            {s.phone ? <DeviceMobile size={26} weight="duotone" /> : <Desktop size={26} weight="duotone" />}
            <div className={styles.sessionInfo}>
              <div className={styles.sessionDevice}>{s.name}</div>
              <div className={styles.sessionMeta}>{s.detail}</div>
            </div>
            {s.current
              ? <Badge variant="success">This device</Badge>
              : <Button variant="danger" size="sm" aria-label={`Log out ${s.name}`} onClick={() => { setSessions(list => list.filter(x => x.id !== s.id)); setMessage(`${s.name} is logged out.`) }}>Log out</Button>}
          </li>
        ))}
      </ul>
      <p role="status" className={styles.note}>{message && <><CheckCircle size={18} weight="fill" /> {message}</>}</p>
    </Card>
  )
}

export function Security() {
  const { user } = useAuth()
  const investor = user.role === 'investor'
  const Icon = investor ? Briefcase : RocketLaunch

  return (
    <div className={styles.page}>
      <div className={[styles.roleBanner, styles[user.role]].join(' ')}>
        <Icon size={30} weight="duotone" />
        <p>
          <b>You are here as an {user.role}.</b>{' '}
          {investor ? 'You can see every deal, fund them and sign terms.' : 'You can follow your round, share documents and meet investors.'}
        </p>
      </div>
      <div className={styles.grid}>
        <Password />
        <TwoStep />
        <Sessions />
      </div>
    </div>
  )
}
