import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { Input } from '../../components/ui/Input'
import { explain } from './errors'
import { RolePicker } from './RolePicker'
import styles from './Login.module.css'

function Step({ title, text, error, onSubmit, children }) {
  const { logout } = useAuth()
  return (
    <main className={styles.step}>
      <div className={styles.form}>
        <h1 className={styles.heading}>{title}</h1>
        <p className={styles.subheading}>{text}</p>
        <form className={styles.fields} onSubmit={onSubmit}>
          {error && <p className={styles.errorBanner} role="alert">{error}</p>}
          {children}
          <button type="button" className={styles.link} onClick={logout}>Log out</button>
        </form>
      </div>
    </main>
  )
}

// For an account that has no name, company and role yet
export function FinishProfile() {
  const { saveProfile, suggestedName } = useAuth()
  const [form, setForm] = useState({ name: suggestedName, company: '', role: 'investor' })
  const [error, setError] = useState('')
  const set = event => setForm(f => ({ ...f, [event.target.name]: event.target.value }))

  const submit = event => {
    event.preventDefault()
    saveProfile({ ...form, name: form.name.trim(), company: form.company.trim() }).catch(problem => setError(explain(problem)))
  }

  return (
    <Step title="One last thing" text="Other members see your name, company and role. They never see your email." error={error} onSubmit={submit}>
      <RolePicker value={form.role} onChange={set} />
      <Input label="Your name" name="name" autoComplete="name" value={form.name} onChange={set} maxLength={60} required />
      <Input label="Company" name="company" autoComplete="organization" value={form.company} onChange={set} maxLength={60} required />
      <Button type="submit" full>Open Nexus</Button>
    </Step>
  )
}

// The second step of the login
export function EnterCode() {
  const { enterCode } = useAuth()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')

  const submit = async event => {
    event.preventDefault()
    if (!await enterCode(code)) { setError('That code is not right. Enter the one your app shows now.'); setCode('') }
  }

  return (
    <Step title="Enter your code" text="Open your authenticator app and enter the 6 digits it shows for Nexus." error={error} onSubmit={submit}>
      <Field label="6-digit code">
        {p => <input {...p} inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required autoFocus value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} />}
      </Field>
      <Button type="submit" full>Continue</Button>
    </Step>
  )
}
