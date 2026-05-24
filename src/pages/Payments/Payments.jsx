import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { useAuth } from '../../context/AuthContext'
import styles from './Payments.module.css'

const INITIAL_TRANSACTIONS = [
  { id: '1', type: 'credit', amount: 500000, sender: 'Apex Ventures',    receiver: 'TechFlow Inc.',   status: 'completed', date: '2026-05-20', note: 'Series A Investment' },
  { id: '2', type: 'debit',  amount: 50000,  sender: 'Alexandra Chen',   receiver: 'GreenPath Ltd.',  status: 'completed', date: '2026-05-22', note: 'Seed Funding' },
  { id: '3', type: 'credit', amount: 250000, sender: 'Bright Capital',   receiver: 'Alexandra Chen',  status: 'pending',   date: '2026-05-23', note: 'Portfolio Transfer' },
  { id: '4', type: 'debit',  amount: 10000,  sender: 'Alexandra Chen',   receiver: 'TechFlow Inc.',   status: 'completed', date: '2026-05-24', note: 'Milestone Payment' },
  { id: '5', type: 'credit', amount: 75000,  sender: 'James Okafor',     receiver: 'Alexandra Chen',  status: 'failed',    date: '2026-05-24', note: 'Deal Deposit' },
]

const STATUS_VARIANTS = { completed: 'success', pending: 'warning', failed: 'danger' }

const formatMoney = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)

export function Payments() {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS)
  const [tab, setTab]                   = useState('overview')
  const [form, setForm]                 = useState({ type: 'transfer', amount: '', receiver: '', note: '' })
  const [loading, setLoading]           = useState(false)
  const [success, setSuccess]           = useState(false)

  const balance    = 4200000
  const totalIn    = transactions.filter(t => t.type === 'credit' && t.status === 'completed').reduce((a, t) => a + t.amount, 0)
  const totalOut   = transactions.filter(t => t.type === 'debit'  && t.status === 'completed').reduce((a, t) => a + t.amount, 0)
  const pending    = transactions.filter(t => t.status === 'pending').length

  const handleSend = async () => {
    if (!form.amount || !form.receiver) return
    setLoading(true)
    await new Promise(r => setTimeout(r, 1500))
    const newTx = {
      id: Date.now().toString(),
      type: 'debit',
      amount: parseFloat(form.amount),
      sender: user?.name || 'You',
      receiver: form.receiver,
      status: 'completed',
      date: new Date().toISOString().split('T')[0],
      note: form.note || form.type,
    }
    setTransactions(ts => [newTx, ...ts])
    setLoading(false)
    setSuccess(true)
    setForm({ type: 'transfer', amount: '', receiver: '', note: '' })
    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <div className={styles.page}>
      {/* Wallet banner */}
      <div className={styles.walletBanner}>
        <div className={styles.walletBg} />
        <div className={styles.walletContent}>
          <div className={styles.walletLabel}>Total Wallet Balance</div>
          <div className={styles.walletAmount}>{formatMoney(balance)}</div>
          <div className={styles.walletSub}>Available for investment · {user?.company}</div>
        </div>
        <div className={styles.walletStats}>
          <div className={styles.walletStat}>
            <div className={styles.walletStatVal} style={{ color: '#10b981' }}>+{formatMoney(totalIn)}</div>
            <div className={styles.walletStatLabel}>Total In</div>
          </div>
          <div className={styles.walletDivider} />
          <div className={styles.walletStat}>
            <div className={styles.walletStatVal} style={{ color: '#ef4444' }}>-{formatMoney(totalOut)}</div>
            <div className={styles.walletStatLabel}>Total Out</div>
          </div>
          <div className={styles.walletDivider} />
          <div className={styles.walletStat}>
            <div className={styles.walletStatVal} style={{ color: '#f59e0b' }}>{pending}</div>
            <div className={styles.walletStatLabel}>Pending</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {['overview', 'send', 'fund-deal'].map(t => (
          <button
            key={t}
            className={[styles.tab, tab === t ? styles.tabActive : ''].join(' ')}
            onClick={() => setTab(t)}
          >
            {t === 'overview' ? '📊 Overview' : t === 'send' ? '💸 Send Money' : '🤝 Fund a Deal'}
          </button>
        ))}
      </div>

      {/* Overview tab */}
      {tab === 'overview' && (
        <Card title="Transaction History" subtitle={`${transactions.length} transactions`}>
          <div className={styles.txTable}>
            <div className={styles.txHeader}>
              <span>Description</span>
              <span>Sender</span>
              <span>Receiver</span>
              <span>Amount</span>
              <span>Status</span>
              <span>Date</span>
            </div>
            {transactions.map(tx => (
              <div key={tx.id} className={styles.txRow}>
                <span className={styles.txNote}>
                  <span className={styles.txIcon}>{tx.type === 'credit' ? '⬇️' : '⬆️'}</span>
                  {tx.note}
                </span>
                <span className={styles.txPerson}>{tx.sender}</span>
                <span className={styles.txPerson}>{tx.receiver}</span>
                <span className={[styles.txAmount, tx.type === 'credit' ? styles.credit : styles.debit].join(' ')}>
                  {tx.type === 'credit' ? '+' : '-'}{formatMoney(tx.amount)}
                </span>
                <Badge variant={STATUS_VARIANTS[tx.status]}>{tx.status}</Badge>
                <span className={styles.txDate}>{tx.date}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Send money tab */}
      {tab === 'send' && (
        <Card title="Send Money" subtitle="Transfer funds to another party">
          {success && (
            <div className={styles.successBanner}>
              ✅ Transaction completed successfully!
            </div>
          )}
          <div className={styles.sendForm}>
            <div className={styles.typeGrid}>
              {['deposit', 'withdraw', 'transfer'].map(t => (
                <button
                  key={t}
                  className={[styles.typeBtn, form.type === t ? styles.typeBtnActive : ''].join(' ')}
                  onClick={() => setForm(f => ({ ...f, type: t }))}
                >
                  <span>{t === 'deposit' ? '⬇️' : t === 'withdraw' ? '⬆️' : '↔️'}</span>
                  <span className={styles.typeBtnLabel}>{t.charAt(0).toUpperCase() + t.slice(1)}</span>
                </button>
              ))}
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Amount (USD)</label>
              <div className={styles.amountInput}>
                <span className={styles.currency}>$</span>
                <input
                  className={styles.input}
                  type="number"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Recipient</label>
              <input
                className={styles.inputFull}
                placeholder="Name or company"
                value={form.receiver}
                onChange={e => setForm(f => ({ ...f, receiver: e.target.value }))}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Note (optional)</label>
              <input
                className={styles.inputFull}
                placeholder="e.g. Milestone payment"
                value={form.note}
                onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
              />
            </div>

            <Button full loading={loading} onClick={handleSend}>
              Send {form.amount ? formatMoney(parseFloat(form.amount)) : 'Money'}
            </Button>
          </div>
        </Card>
      )}

      {/* Fund a deal tab */}
      {tab === 'fund-deal' && (
        <div className={styles.dealGrid}>
          {[
            { company: 'TechFlow Inc.',   ask: 500000,  raised: 350000, stage: 'Series A', sector: 'SaaS' },
            { company: 'GreenPath Ltd.',  ask: 200000,  raised: 80000,  stage: 'Seed',     sector: 'CleanTech' },
            { company: 'MedCore Health',  ask: 1000000, raised: 600000, stage: 'Series B', sector: 'HealthTech' },
          ].map(deal => {
            const pct = Math.round(deal.raised / deal.ask * 100)
            return (
              <Card key={deal.company} hoverable accent="brand">
                <div className={styles.dealHeader}>
                  <div>
                    <div className={styles.dealCompany}>{deal.company}</div>
                    <div className={styles.dealSector}>{deal.sector}</div>
                  </div>
                  <Badge variant="brand">{deal.stage}</Badge>
                </div>
                <div className={styles.dealProgress}>
                  <div className={styles.dealProgressBar}>
                    <div className={styles.dealProgressFill} style={{ width: `${pct}%` }} />
                  </div>
                  <div className={styles.dealProgressMeta}>
                    <span>{formatMoney(deal.raised)} raised</span>
                    <span>{pct}%</span>
                    <span>Goal: {formatMoney(deal.ask)}</span>
                  </div>
                </div>
                <Button full onClick={() => { setTab('send'); setForm(f => ({ ...f, receiver: deal.company, note: `${deal.stage} Investment` })) }}>
                  Invest in {deal.company}
                </Button>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}