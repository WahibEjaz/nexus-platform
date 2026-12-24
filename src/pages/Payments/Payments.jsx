import { useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Bank, CheckCircle, PaperPlaneTilt, PlusCircle } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../data/DataContext'
import { CONTACTS } from '../../data/seed'
import { day, money } from '../../lib/format'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field } from '../../components/ui/Field'
import styles from './Payments.module.css'

const VARIANTS = { completed: 'success', pending: 'warning', failed: 'danger' }
const BANK = 'Bank account'

const KINDS = [
  { id: 'send',     label: 'Send',     Icon: PaperPlaneTilt },
  { id: 'add',      label: 'Add money', Icon: PlusCircle },
  { id: 'withdraw', label: 'Withdraw', Icon: Bank },
]

function History({ payments, company }) {
  return (
    <Card title="History">
      <ul className={styles.txTable}>
        {payments.map(p => {
          const incoming = p.to === company
          const Icon = incoming ? ArrowDownLeft : ArrowUpRight
          return (
            <li key={p.id} className={styles.txRow}>
              <span className={[styles.txIcon, incoming ? styles.credit : ''].join(' ')}><Icon size={18} weight="bold" /></span>
              <span className={styles.txInfo}>
                <span className={styles.txNote}>{p.note}</span>
                <span className={styles.txMeta}>{incoming ? `From ${p.from}` : `To ${p.to}`}, {day(p.date)}</span>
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
  const { pay, balance, deals } = useData()
  const companies = [...new Set([...deals.map(d => d.company), ...CONTACTS.map(c => c.company)])].filter(c => c !== user.company)
  const [kind, setKind] = useState('send')
  const [form, setForm] = useState({ amount: '', to: start?.to ?? companies[0], note: start?.note ?? '' })
  const [error, setError] = useState('')
  const set = name => event => { setError(''); setForm(f => ({ ...f, [name]: event.target.value })) }

  const submit = event => {
    event.preventDefault()
    const amount = Math.round(Number(form.amount) * 100) / 100
    if (!(amount > 0)) { setError('Enter an amount above zero'); return }
    if (kind !== 'add' && amount > balance) { setError(`You have ${money(balance)}`); return }
    if (amount > 1e9) { setError('That is more than this demo can handle'); return }
    const me = user.company
    const sides = { send: { from: me, to: form.to }, add: { from: BANK, to: me }, withdraw: { from: me, to: BANK } }[kind]
    const note = form.note.trim() || { send: 'Payment', add: 'Added to wallet', withdraw: 'Withdrawal' }[kind]
    pay({ ...sides, amount, note })
    onPaid(kind === 'add' ? `${money(amount)} is in your wallet.` : `${money(amount)} went to ${sides.to}.`)
  }

  return (
    <Card>
      <form className={styles.sendForm} onSubmit={submit} noValidate>
        <fieldset className={styles.typeGrid}>
          <legend>What do you want to do?</legend>
          {KINDS.map(({ id, label, Icon }) => (
            <label key={id} className={styles.typeBtn}>
              <input type="radio" name="kind" checked={kind === id} onChange={() => { setKind(id); setError('') }} />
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
            <select {...p} value={form.to} onChange={set('to')}>{companies.map(c => <option key={c}>{c}</option>)}</select>
          )}</Field>
        )}
        <Field label="Note (optional)">{p => <input {...p} value={form.note} onChange={set('note')} maxLength={60} />}</Field>
        <Button type="submit" full>{KINDS.find(k => k.id === kind).label}{Number(form.amount) > 0 ? ` ${money(Number(form.amount))}` : ''}</Button>
        <p className={styles.small}>This is play money. No real payment is made.</p>
      </form>
    </Card>
  )
}

function Deals({ onFund }) {
  const { user } = useAuth()
  const { deals, payments } = useData()
  const own = deals.find(d => d.company === user.company)
  const list = own ? [own] : deals

  return (
    <div className={styles.dealGrid}>
      {list.map(deal => {
        const percent = Math.min(100, Math.round(deal.raised / deal.ask * 100))
        return (
          <Card key={deal.company} title={deal.company} subtitle={deal.sector} action={<Badge variant="brand">{deal.stage}</Badge>}>
            <div className={styles.dealProgressBar} role="img" aria-label={`${percent}% raised`}><div style={{ width: `${percent}%` }} /></div>
            <div className={styles.dealProgressMeta}><span><b>{money(deal.raised)}</b> raised</span><span>{percent}% of {money(deal.ask)}</span></div>
            {!own && <Button full onClick={() => onFund({ to: deal.company, note: `${deal.stage} investment` })}>Fund this deal</Button>}
          </Card>
        )
      })}
      {own && (
        <Card title="Who paid in">
          <ul className={styles.backers}>
            {payments.filter(p => p.to === own.company && p.from !== BANK && p.status === 'completed').map(p => (
              <li key={p.id}><span>{p.from}<small>{p.note}</small></span><b>{money(p.amount)}</b></li>
            ))}
          </ul>
        </Card>
      )}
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
    { id: 'deals', label: user.role === 'investor' ? 'Fund a deal' : 'My round' },
  ]

  const openTab = (id, prefill = null) => { setTab(id); setStart(prefill); setMessage('') }

  return (
    <div className={styles.page}>
      <div className={styles.walletBanner}>
        <div>
          <div className={styles.walletLabel}>{user.company} wallet</div>
          <div className={styles.walletAmount}>{money(balance)}</div>
        </div>
        <dl className={styles.walletStats}>
          <div><dt>Money in</dt><dd>{money(moneyIn)}</dd></div>
          <div><dt>Money out</dt><dd>{money(moneyOut)}</dd></div>
          <div><dt>Pending</dt><dd>{payments.filter(p => p.status === 'pending').length}</dd></div>
        </dl>
      </div>

      <div className={styles.tabs}>
        {TABS.map(t => (
          <button key={t.id} type="button" aria-pressed={tab === t.id} className={[styles.tab, tab === t.id ? styles.tabActive : ''].join(' ')} onClick={() => openTab(t.id)}>{t.label}</button>
        ))}
      </div>

      <div role="status">{message && <p className={styles.successBanner}><CheckCircle size={20} weight="fill" /> {message}</p>}</div>

      {tab === 'history' && <History payments={payments} company={user.company} />}
      {tab === 'pay' && <PayForm start={start} onPaid={text => { openTab('history'); setMessage(text) }} />}
      {tab === 'deals' && <Deals onFund={prefill => openTab('pay', prefill)} />}
    </div>
  )
}
