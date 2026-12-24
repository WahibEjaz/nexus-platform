import { useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Bank, CheckCircle, PaperPlaneTilt, PencilSimple, PlusCircle } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { BANK, useData } from '../../data/DataContext'
import { day, money } from '../../lib/format'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field } from '../../components/ui/Field'
import styles from './Payments.module.css'

const VARIANTS = { completed: 'success', pending: 'warning', failed: 'danger' }
const MOST = 1e9

const KINDS = [
  { id: 'send',     label: 'Send',      Icon: PaperPlaneTilt },
  { id: 'add',      label: 'Add money', Icon: PlusCircle },
  { id: 'withdraw', label: 'Withdraw',  Icon: Bank },
]

function History() {
  const { user } = useAuth()
  const { payments, person } = useData()
  return (
    <Card title="History">
      {payments.length === 0 && <p className={styles.empty}>Nothing yet. Add some test money to start.</p>}
      <ul className={styles.txTable}>
        {payments.map(p => {
          const incoming = p.to === user.id
          const Icon = incoming ? ArrowDownLeft : ArrowUpRight
          return (
            <li key={p.id} className={styles.txRow}>
              <span className={[styles.txIcon, incoming ? styles.credit : ''].join(' ')}><Icon size={18} weight="bold" /></span>
              <span className={styles.txInfo}>
                <span className={styles.txNote}>{p.note}</span>
                <span className={styles.txMeta}>{incoming ? `From ${person(p.from).company}` : `To ${person(p.to).company}`}, {day(p.date)}</span>
              </span>
              <Badge variant={VARIANTS[p.status]}>{p.status}</Badge>
              <span className={[styles.txAmount, incoming ? styles.credit : '', p.status !== 'completed' ? styles.dim : ''].join(' ')}>
                {incoming ? '+' : '-'}{money(p.amount)}
              </span>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function PayForm({ start, onPaid }) {
  const { user } = useAuth()
  const { pay, balance, others, person, deals } = useData()
  const [kind, setKind] = useState(start || balance > 0 ? 'send' : 'add')
  const [form, setForm] = useState({ amount: '', to: start?.to ?? others[0]?.id ?? '', note: start?.note ?? '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = name => event => { setError(''); setForm(f => ({ ...f, [name]: event.target.value })) }

  const submit = async event => {
    event.preventDefault()
    const amount = Math.round(Number(form.amount) * 100) / 100
    if (!(amount > 0)) { setError('Enter an amount above zero'); return }
    if (kind !== 'add' && amount > balance) { setError(`You have ${money(balance)}`); return }
    if (amount > MOST) { setError(`The most is ${money(MOST)}`); return }
    const sides = { send: { from: user.id, to: form.to }, add: { from: BANK, to: user.id }, withdraw: { from: user.id, to: BANK } }[kind]
    const note = form.note.trim() || { send: 'Payment', add: 'Added to wallet', withdraw: 'Withdrawal' }[kind]
    const toName = person(sides.to).company
    // Money from an investor counts for the round of the founder
    const raises = kind === 'send' && user.role === 'investor' && deals.some(d => d.id === form.to) ? form.to : undefined
    setBusy(true)
    const saved = await pay({ ...sides, amount, note, toName, raises })
    setBusy(false)
    if (saved !== null) onPaid(kind === 'add' ? `${money(amount)} is in your wallet.` : `${money(amount)} went to ${toName}.`)
  }

  return (
    <Card>
      <form className={styles.sendForm} onSubmit={submit} noValidate>
        <fieldset className={styles.typeGrid}>
          <legend>What do you want to do?</legend>
          {KINDS.map(({ id, label, Icon }) => (
            <label key={id} className={styles.typeBtn}>
              <input type="radio" name="kind" checked={kind === id} disabled={id === 'send' && !others.length} onChange={() => { setKind(id); setError('') }} />
              <Icon size={24} weight="duotone" />
              {label}
            </label>
          ))}
        </fieldset>
        <Field label="Amount in US dollars" error={error} hint={kind === 'add' ? undefined : `You have ${money(balance)}`}>
          {p => <input {...p} type="number" inputMode="decimal" min="0" step="any" value={form.amount} onChange={set('amount')} />}
        </Field>
        {kind === 'send' && (
          <Field label="To">{p => (
            <select {...p} value={form.to} onChange={set('to')}>{others.map(o => <option key={o.id} value={o.id}>{o.company}, {o.name}</option>)}</select>
          )}</Field>
        )}
        <Field label="Note (optional)">{p => <input {...p} value={form.note} onChange={set('note')} maxLength={60} />}</Field>
        <Button type="submit" full disabled={busy}>{KINDS.find(k => k.id === kind).label}{Number(form.amount) > 0 ? ` ${money(Number(form.amount))}` : ''}</Button>
        <p className={styles.small}>This is test money. No bank or card is involved.</p>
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
    if (await saveRound({ stage: form.stage, sector: form.sector.trim(), goal, about: form.about.trim() }) !== null) onClose()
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

  const paid = payments.filter(p => p.to === user.id && p.from !== BANK && p.status === 'completed')
  return (
    <div className={styles.dealGrid}>
      <Card title={round.company} subtitle={round.sector} action={<Badge variant="brand">{round.stage}</Badge>}>
        {round.about && <p className={styles.about}>{round.about}</p>}
        <Progress deal={round} />
        <Button variant="secondary" full onClick={() => setEditing(true)}><PencilSimple size={18} /> Change round</Button>
      </Card>
      <Card title="Who paid in">
        {paid.length === 0 && <p className={styles.empty}>Nobody yet. Investors see your round under Fund a round.</p>}
        <ul className={styles.backers}>
          {paid.map(p => <li key={p.id}><span>{person(p.from).company}<small>{p.note}</small></span><b>{money(p.amount)}</b></li>)}
        </ul>
      </Card>
    </div>
  )
}

export function Payments() {
  const { user } = useAuth()
  const { payments, balance, moneyIn, moneyOut } = useData()
  const [tab, setTab] = useState('history')
  const [start, setStart] = useState(null) // the form can open already filled in
  const [message, setMessage] = useState('')

  const TABS = [
    { id: 'history', label: 'History' },
    { id: 'pay', label: 'Move money' },
    { id: 'deals', label: user.role === 'investor' ? 'Fund a round' : 'My round' },
  ]

  const openTab = (id, prefill = null) => { setTab(id); setStart(prefill); setMessage('') }

  return (
    <div className={styles.page}>
      <div className={styles.walletBanner}>
        <div>
          <div className={styles.walletLabel}>{user.company} wallet, test money</div>
          <div className={styles.walletAmount}>{money(balance)}</div>
        </div>
        <dl className={styles.walletStats}>
          <div><dt>Money in</dt><dd>{money(moneyIn)}</dd></div>
          <div><dt>Money out</dt><dd>{money(moneyOut)}</dd></div>
          {payments.some(p => p.status === 'pending') && <div><dt>Pending</dt><dd>{payments.filter(p => p.status === 'pending').length}</dd></div>}
        </dl>
      </div>

      <div className={styles.tabs}>
        {TABS.map(t => (
          <button key={t.id} type="button" aria-pressed={tab === t.id} className={[styles.tab, tab === t.id ? styles.tabActive : ''].join(' ')} onClick={() => openTab(t.id)}>{t.label}</button>
        ))}
      </div>

      <div role="status">{message && <p className={styles.successBanner}><CheckCircle size={20} weight="fill" /> {message}</p>}</div>

      {tab === 'history' && <History />}
      {tab === 'pay' && <PayForm key={start?.to} start={start} onPaid={text => { openTab('history'); setMessage(text) }} />}
      {tab === 'deals' && (user.role === 'investor' ? <Deals onFund={prefill => openTab('pay', prefill)} /> : <MyRound />)}
    </div>
  )
}
