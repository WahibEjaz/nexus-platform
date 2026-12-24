import { useEffect, useState } from 'react'
import { Check, CheckCircle, Desktop, DeviceMobile, ShieldCheck, ShieldWarning } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { ago } from '../../lib/format'
import { createSecret, isRightCode, setupLink } from '../../lib/totp'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field } from '../../components/ui/Field'
import { Input } from '../../components/ui/Input'
import { explain } from '../Login/errors'
import styles from './Security.module.css'

const RULES = [
  ['At least 8 characters', p => p.length >= 8],
  ['One capital letter', p => /[A-Z]/.test(p)],
  ['One number', p => /\d/.test(p)],
  ['One symbol', p => /[^A-Za-z0-9]/.test(p)],
]

function Done({ children }) {
  return <p role="status" className={styles.note}>{children && <><CheckCircle size={18} weight="fill" /> {children}</>}</p>
}

function Profile() {
  const { user, isDemo, saveProfile } = useAuth()
  const [form, setForm] = useState({ name: user.name, company: user.company })
  const [done, setDone] = useState('')
  const [error, setError] = useState('')
  const set = event => { setDone(''); setForm(f => ({ ...f, [event.target.name]: event.target.value })) }

  const submit = async event => {
    event.preventDefault()
    setError('')
    try {
      await saveProfile({ name: form.name.trim(), company: form.company.trim(), role: user.role })
      setDone('Saved. Everybody sees the new details.')
    } catch (problem) { setError(explain(problem)) }
  }

  return (
    <Card title="Your profile" action={<Badge variant={user.role}>{user.role}</Badge>}>
      <form className={styles.form} onSubmit={submit}>
        <fieldset className={styles.plain} disabled={isDemo}>
          <Input label="Name" name="name" autoComplete="name" value={form.name} onChange={set} maxLength={60} required error={error} />
          <Input label="Company" name="company" autoComplete="organization" value={form.company} onChange={set} maxLength={60} required />
          <Button type="submit" full>Save profile</Button>
        </fieldset>
        <Done>{done}</Done>
      </form>
    </Card>
  )
}

function Password() {
  const { user, isDemo, changePassword } = useAuth()
  const [form, setForm] = useState({ current: '', next: '', again: '' })
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState('')
  const set = name => event => { setDone(''); setErrors({}); setForm(f => ({ ...f, [name]: event.target.value })) }

  const submit = async event => {
    event.preventDefault()
    const wrong = {}
    if (!RULES.every(([, passes]) => passes(form.next))) wrong.next = 'This does not meet every rule yet'
    if (form.next !== form.again) wrong.again = 'The two passwords are different'
    setErrors(wrong)
    if (Object.keys(wrong).length) return
    try {
      await changePassword(form.current, form.next)
      setForm({ current: '', next: '', again: '' })
      setDone('Your password is changed.')
    } catch (problem) { setErrors({ current: /credential|password/.test(problem.code) ? 'This password is wrong' : explain(problem) }) }
  }

  return (
    <Card title="Change password">
      <form className={styles.form} onSubmit={submit}>
        <fieldset className={styles.plain} disabled={isDemo}>
          <input type="hidden" name="username" value={user.email ?? ''} autoComplete="username" />
          <Input label="Current password" type="password" autoComplete="current-password" value={form.current} onChange={set('current')} error={errors.current} required />
          <div>
            <Input label="New password" type="password" autoComplete="new-password" value={form.next} onChange={set('next')} error={errors.next} required />
            <ul className={styles.rules}>
              {RULES.map(([text, passes]) => {
                const met = passes(form.next)
                return <li key={text} className={met ? styles.met : ''}><Check size={14} weight="bold" /> {text}<span className="sr-only">{met ? ', done' : ', not yet'}</span></li>
              })}
            </ul>
          </div>
          <Input label="New password again" type="password" autoComplete="new-password" value={form.again} onChange={set('again')} error={errors.again} required />
          <Button type="submit" full>Change password</Button>
        </fieldset>
        <Done>{done}</Done>
      </form>
    </Card>
  )
}

function TwoStep() {
  const { user, isDemo, twoStep, setTwoStep, enterCode } = useAuth()
  const [step, setStep] = useState(twoStep ? 'on' : 'off') // off, setup, on or stop
  const [secret, setSecret] = useState('')
  const [picture, setPicture] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!secret) return
    import('qrcode').then(({ default: QR }) => QR.toDataURL(setupLink(secret, user.email), { margin: 1, width: 360 })).then(setPicture)
  }, [secret, user.email])

  const go = next => { setStep(next); setSecret(next === 'setup' ? createSecret() : ''); setPicture(''); setCode(''); setError('') }

  const submit = async event => {
    event.preventDefault()
    const right = step === 'setup' ? await isRightCode(secret, code) : await enterCode(code)
    if (!right) { setError('That code is not right. Enter the one your app shows now'); return }
    try {
      await setTwoStep(step === 'setup' ? secret : null)
      go(step === 'setup' ? 'on' : 'off')
    } catch (problem) { setError(explain(problem)) }
  }

  const codeField = (
    <Field label="6-digit code" error={error}>
      {p => <input {...p} className={`${p.className} ${styles.code}`} inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required value={code}
        onChange={e => { setError(''); setCode(e.target.value.replace(/\D/g, '')) }} />}
    </Field>
  )

  return (
    <Card title="Two-step login" action={<Badge variant={twoStep ? 'success' : 'default'}>{twoStep ? 'On' : 'Off'}</Badge>}>
      {step === 'off' && (
        <div className={styles.twoFA}>
          <ShieldWarning size={52} weight="duotone" />
          <p>Ask for a code from your phone as well as the password. It works with any authenticator app, like Google Authenticator.</p>
          <Button disabled={isDemo} onClick={() => go('setup')}>Set it up</Button>
        </div>
      )}
      {step === 'setup' && (
        <form className={styles.twoFA} onSubmit={submit}>
          <p>Scan this with your authenticator app, then enter the 6 digits it shows.</p>
          {picture ? <img src={picture} width="180" height="180" alt="QR code for your authenticator app" /> : <div className={styles.qrWait} />}
          <p className={styles.secret}>Or type this key: <code>{secret.match(/.{4}/g)?.join(' ')}</code></p>
          {codeField}
          <div className={styles.buttons}>
            <Button variant="secondary" onClick={() => go('off')}>Cancel</Button>
            <Button type="submit">Turn on</Button>
          </div>
        </form>
      )}
      {step === 'on' && (
        <div className={styles.twoFA}>
          <ShieldCheck size={52} weight="duotone" className={styles.good} />
          <p>Nexus asks for a code from your app each time you log in.</p>
          <Button variant="secondary" onClick={() => go('stop')}>Turn off</Button>
        </div>
      )}
      {step === 'stop' && (
        <form className={styles.twoFA} onSubmit={submit}>
          <p>Enter a code from your app to turn two-step login off.</p>
          {codeField}
          <div className={styles.buttons}>
            <Button variant="secondary" onClick={() => go('on')}>Keep it on</Button>
            <Button type="submit" variant="danger">Turn off</Button>
          </div>
        </form>
      )}
    </Card>
  )
}

function Devices() {
  const { devices, logOutDevice } = useAuth()
  const [message, setMessage] = useState('')

  return (
    <Card title="Where you are logged in" className={styles.fullWidth}>
      <ul className={styles.sessionList}>
        {devices.sort((a, b) => b.current - a.current || b.at - a.at).map(d => (
          <li key={d.id} className={styles.sessionRow}>
            {/Android|iPhone/.test(d.name) ? <DeviceMobile size={26} weight="duotone" /> : <Desktop size={26} weight="duotone" />}
            <div className={styles.sessionInfo}>
              <div className={styles.sessionDevice}>{d.name}</div>
              <div className={styles.sessionMeta}>{d.current ? 'Active now' : `Last opened ${ago(d.at)}`}</div>
            </div>
            {d.current
              ? <Badge variant="success">This device</Badge>
              : <Button variant="danger" size="sm" aria-label={`Log out ${d.name}`} onClick={async () => { await logOutDevice(d.id); setMessage(`${d.name} is logged out.`) }}>Log out</Button>}
          </li>
        ))}
      </ul>
      <Done>{message}</Done>
    </Card>
  )
}

export function Security() {
  const { isDemo } = useAuth()
  return (
    <div className={styles.page}>
      {isDemo && <p className={styles.demoNote}>The demo has no real account, so there is nothing to change here. Create an account to use these.</p>}
      <div className={styles.grid}>
        <Profile />
        <TwoStep />
        <Password />
        {!isDemo && <Devices />}
      </div>
    </div>
  )
}
