import { useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, CheckCircle, PencilSimple } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../data/DataContext'
import { day, money } from '../../lib/format'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field } from '../../components/ui/Field'
import styles from './Payments.module.css'

const STATUS = { completed: ['success', 'arrived'], pending: ['warning', 'waiting'], failed: ['danger', 'not received'] }
const MOST = 1e9

function History({ onDone }) {
  const { user } = useAuth()
  const { payments, person, deals, answerPayment, takeBackPayment } = useData()
  const [busy, setBusy] = useState(false)
  const run = async (action, message) => { setBusy(true); const saved = await action(); setBusy(false); if (saved !== null) onDone(message) }
  // Money from an investor counts for the round of the founder who gets it
  const forRound = p => person(p.from).role === 'investor' && deals.some(d => d.id === user.id)

  return (
    <Card title="History">
      {payments.length === 0 && <p className={styles.empty}>Nothing yet. When you have sent money to a member, write it down here and they confirm it.</p>}
      <ul className={styles.txTable}>
        {payments.map(p => {
          const incoming = p.to === user.id
          const Icon = incoming ? ArrowDownLeft : ArrowUpRight
          const [variant, label] = STATUS[p.status]
          const other = incoming ? person(p.from).company : person(p.to).company
          return (
            <li key={p.id} className={styles.txRow}>
              <span className={[styles.txIcon, incoming ? styles.credit : ''].join(' ')}><Icon size={18} weight="bold" /></span>
              <span className={styles.txInfo}>
                <span className={styles.txNote}>{p.note}</span>
                <span className={styles.txMeta}>{incoming ? `From ${other}` : `To ${other}`}, {day(p.date)}{p.reference && `, reference ${p.reference}`}</span>
              </span>
              <Badge variant={variant}>{label}</Badge>
              <span className={[styles.txAmount, incoming && p.status === 'completed' ? styles.credit : '', p.status !== 'completed' ? styles.dim : ''].join(' ')}>
                {incoming ? '+' : '-'}{money(p.amount)}
              </span>
              {p.status === 'pending' && (
                <span className={styles.txActions}>
                  {incoming ? (
                    <>
                      <span>Is it in your bank account?</span>
                      <Button size="sm" disabled={busy} onClick={() => run(() => answerPayment(p, true, forRound(p)), `You confirmed ${money(p.amount)} from ${other}.`)}>It arrived</Button>
                      <Button size="sm" variant="secondary" disabled={busy} onClick={() => run(() => answerPayment(p, false), `${other} sees that the money did not arrive.`)}>Not received</Button>
                    </>
                  ) : (
                    <>
                      <span>{other} has not confirmed it yet.</span>
                      <Button size="sm" variant="secondary" disabled={busy} onClick={() => run(() => takeBackPayment(p), 'The record is gone.')}>Take it back</Button>
                    </>
                  )}
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function PayForm({ start, onPaid }) {
  const { recordPayment, others, person } = useData()
  const [form, setForm] = useState({ amount: '', to: start?.to ?? others[0]?.id ?? '', note: start?.note ?? '', reference: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = name => event => { setError(''); setForm(f => ({ ...f, [name]: event.target.value })) }

  const submit = async event => {
    event.preventDefault()
    const amount = Math.round(Number(form.amount) * 100) / 100
    if (!(amount > 0)) { setError('Enter an amount above zero'); return }
    if (amount > MOST) { setError(`The most is ${money(MOST)}`); return }
    const toName = person(form.to).company
    setBusy(true)
    const saved = await recordPayment({ to: form.to, amount, note: form.note.trim() || 'Payment', reference: form.reference.trim(), toName })
    setBusy(false)
    if (saved !== null) onPaid(`${toName} sees the ${money(amount)} now and confirms it when the money arrives.`)
  }

  if (!others.length) return <Card title="Record a transfer"><p className={styles.empty}>Nobody else is on Nexus yet. Invite the person you work with from the dashboard.</p></Card>
  return (
    <Card title="Record a transfer" subtitle="Send the money from your own bank first. Nexus never touches it, and keeps the record you both agree on.">
      <form className={styles.sendForm} onSubmit={submit} noValidate>
        <Field label="Amount in US dollars" error={error}>
          {p => <input {...p} type="number" inputMode="decimal" min="0" step="any" value={form.amount} onChange={set('amount')} />}
        </Field>
        <Field label="To" hint="Get the bank details from them in a document or a call.">{p => (
          <select {...p} value={form.to} onChange={set('to')}>{others.map(o => <option key={o.id} value={o.id}>{o.company}, {o.name}</option>)}</select>
        )}</Field>
        <Field label="What is it for?">{p => <input {...p} value={form.note} onChange={set('note')} maxLength={60} />}</Field>
        <Field label="Bank reference (optional)" hint="So they can find it on their statement.">{p => <input {...p} value={form.reference} onChange={set('reference')} maxLength={40} />}</Field>
        <Button type="submit" full disabled={busy}>Record{Number(form.amount) > 0 ? ` ${money(Number(form.amount))}` : ' the transfer'}</Button>
      </form>
    </Card>
  )
}

function Progress({ deal }) {
  const percent = Math.round(deal.raised / deal.goal * 100)
  return (
    <>
      <div className={styles.dealProgressBar} role="img" aria-label={`${percent}% raised`}><div style={{ width: `${Math.min(100, percent)}%` }} /></div>
      <div className={styles.dealProgressMeta}><span><b>{money(deal.raised)}</b> raised</span><span>{percent}% of {money(deal.goal)}</span></div>
    </>
  )
}

function Deals({ onFund }) {
  const { deals, person } = useData()
  if (!deals.length) return <Card title="Open rounds"><p className={styles.empty}>No founder has opened a round yet.</p></Card>
  return (
    <div className={styles.dealGrid}>
      {deals.map(deal => (
        <Card key={deal.id} title={deal.company} subtitle={`${deal.sector}, ${person(deal.id).name}`} action={<Badge variant="brand">{deal.stage}</Badge>}>
          {deal.about && <p className={styles.about}>{deal.about}</p>}
          <Progress deal={deal} />
          <Button full onClick={() => onFund({ to: deal.id, note: `${deal.stage} investment` })}>Fund this round</Button>
        </Card>
      ))}
    </div>
  )
}

function RoundForm({ round, onClose }) {
  const { saveRound } = useData()
  const [form, setForm] = useState({ stage: round?.stage ?? 'Seed', sector: round?.sector ?? '', goal: round?.goal ?? '', about: round?.about ?? '' })
  const [error, setError] = useState('')
  const set = event => { setError(''); setForm(f => ({ ...f, [event.target.name]: event.target.value })) }

  const submit = async event => {
    event.preventDefault()
    const goal = Math.round(Number(form.goal))
    if (!(goal > 0) || goal > MOST) { setError(`Enter an amount up to ${money(MOST)}`); return }
    const about = form.about.trim()
    if (await saveRound({ stage: form.stage, sector: form.sector.trim(), goal, ...(about && { about }) }) !== null) onClose()
  }

  return (
    <Card title={round ? 'Change your round' : 'Open your round'}>
      <form className={styles.sendForm} onSubmit={submit}>
        <Field label="Stage">{p => (
          <select {...p} name="stage" value={form.stage} onChange={set}>{['Pre-seed', 'Seed', 'Series A', 'Series B', 'Series C'].map(s => <option key={s}>{s}</option>)}</select>
        )}</Field>
        <Field label="Sector">{p => <input {...p} name="sector" value={form.sector} onChange={set} maxLength={30} placeholder="For example, HealthTech" required />}</Field>
        <Field label="Goal in US dollars" error={error}>{p => <input {...p} name="goal" type="number" inputMode="numeric" min="1" value={form.goal} onChange={set} required />}</Field>
        <Field label="What does your company do?" hint="Investors see this next to your round.">{p => <input {...p} name="about" value={form.about} onChange={set} maxLength={200} />}</Field>
        <Button type="submit" full>{round ? 'Save round' : 'Open round'}</Button>
        {round && <Button variant="secondary" full onClick={onClose}>Cancel</Button>}
      </form>
    </Card>
  )
}

function MyRound() {
  const { user } = useAuth()
  const { deals, payments, person } = useData()
  const [editing, setEditing] = useState(false)
  const round = deals.find(d => d.id === user.id)
  if (!round || editing) return <RoundForm round={round} onClose={() => setEditing(false)} />

  const paid = payments.filter(p => p.to === user.id && p.status === 'completed')
  return (
    <div className={styles.dealGrid}>
      <Card title={round.company} subtitle={round.sector} action={<Badge variant="brand">{round.stage}</Badge>}>
        {round.about && <p className={styles.about}>{round.about}</p>}
        <Progress deal={round} />
        <Button variant="secondary" full onClick={() => setEditing(true)}><PencilSimple size={18} /> Change round</Button>
      </Card>
      <Card title="Who paid in">
        {paid.length === 0 && <p className={styles.empty}>Nobody yet. Investors see your round under Open rounds.</p>}
        <ul className={styles.backers}>
          {paid.map(p => <li key={p.id}><span>{person(p.from).company}<small>{p.note}</small></span><b>{money(p.amount)}</b></li>)}
        </ul>
      </Card>
    </div>
  )
}

export function Payments() {
  const { user } = useAuth()
  const { payments, moneyIn, moneyOut } = useData()
  const [tab, setTab] = useState('history')
  const [start, setStart] = useState(null) // the form can open already filled in
  const [message, setMessage] = useState('')

  const TABS = [
    { id: 'history', label: 'History' },
    { id: 'pay', label: 'Record a transfer' },
    { id: 'deals', label: user.role === 'investor' ? 'Open rounds' : 'My round' },
  ]

  const investor = user.role === 'investor'
  const openTab = (id, prefill = null) => { setTab(id); setStart(prefill); setMessage('') }

  return (
    <div className={styles.page}>
      <div className={styles.walletBanner}>
        <div>
          <div className={styles.walletLabel}>{investor ? 'You paid out' : 'You received'}</div>
          <div className={styles.walletAmount}>{money(investor ? moneyOut : moneyIn)}</div>
        </div>
        <dl className={styles.walletStats}>
          <div><dt>{investor ? 'You received' : 'You paid out'}</dt><dd>{money(investor ? moneyIn : moneyOut)}</dd></div>
          <div><dt>Not confirmed yet</dt><dd>{payments.filter(p => p.status === 'pending').length}</dd></div>
        </dl>
      </div>

      <div className={styles.tabs}>
        {TABS.map(t => (
          <button key={t.id} type="button" aria-pressed={tab === t.id} className={[styles.tab, tab === t.id ? styles.tabActive : ''].join(' ')} onClick={() => openTab(t.id)}>{t.label}</button>
        ))}
      </div>

      <div role="status">{message && <p className={styles.successBanner}><CheckCircle size={20} weight="fill" /> {message}</p>}</div>

      {tab === 'history' && <History onDone={setMessage} />}
      {tab === 'pay' && <PayForm key={start?.to} start={start} onPaid={text => { openTab('history'); setMessage(text) }} />}
      {tab === 'deals' && (user.role === 'investor' ? <Deals onFund={prefill => openTab('pay', prefill)} /> : <MyRound />)}
    </div>
  )
}
