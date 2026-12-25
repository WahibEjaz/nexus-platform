import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { initials, money } from '../lib/format'

// The pages read everything from here and change it through the actions below.
// The store behind it is the demo (demoStore.js) or Firebase (onlineStore.js).

const DataContext = createContext(null)
export const useData = () => useContext(DataContext)

const newId = () => crypto.randomUUID()
const toList = group => Object.entries(group).map(([id, value]) => ({ ...value, id }))

export function DataProvider({ children }) {
  const { user, store } = useAuth()
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)
  const [notSaved, setNotSaved] = useState(false)

  useEffect(() => store.watch(next => { setFailed(false); setData(next) }, () => setFailed(true)), [store])

  const actions = useMemo(() => {
    // Every action reports a problem in the same place
    const safe = action => (...input) => {
      setNotSaved(false)
      return Promise.resolve(action(...input)).catch(problem => { console.error(problem); setNotSaved(true); return null })
    }
    const other = item => (item.from === user.id ? item.to : item.from)

    return {
      requestMeeting: safe(({ title, to, start, minutes }) => store.save({
        kind: 'meetings', id: newId(), parties: [user.id, to],
        value: { title, start, end: new Date(new Date(start).getTime() + minutes * 60000).toISOString(), status: 'pending', from: user.id, to },
        activity: { type: 'meeting', text: `asked for a meeting: ${title}` },
      })),

      answerMeeting: safe(({ id, ...meeting }, status) => store.save({
        kind: 'meetings', id, parties: [user.id, other(meeting)],
        value: status === 'cancelled' ? null : { ...meeting, status },
        activity: { type: 'meeting', text: `${{ confirmed: 'accepted', declined: 'declined', cancelled: 'cancelled' }[status]} ${meeting.title}` },
      })),

      // Returns the id of the new document
      addDocument: safe(async (name, bytes) => {
        const id = newId()
        await store.putFile(id, bytes, [user.id])
        await store.save({
          kind: 'documents', id, parties: [user.id],
          value: { name, size: bytes.length, owner: user.id, status: 'draft', date: new Date().toISOString(), parties: { [user.id]: true } },
          activity: { type: 'document', text: `added ${name}` },
        })
        return id
      }),

      sendDocument: safe(async ({ id, ...doc }, to) => {
        await store.shareFile(id, to)
        return store.save({
          kind: 'documents', id, parties: [user.id, to],
          value: { ...doc, status: 'review', parties: { [user.id]: true, [to]: true } },
          activity: { type: 'document', text: `sent ${doc.name} for signing` },
        })
      }),

      signDocument: safe(({ id, ...doc }, mark) => {
        const signatures = { ...doc.signatures, [user.id]: { mark, at: new Date().toISOString() } }
        const parties = Object.keys(doc.parties)
        return store.save({
          kind: 'documents', id, parties,
          value: { ...doc, signatures, status: parties.every(p => signatures[p]) ? 'signed' : 'review' },
          activity: { type: 'document', text: `signed ${doc.name}` },
        })
      }),

      // A transfer between two banks is written down by the sender and confirmed by the receiver
      recordPayment: safe(({ to, amount, note, reference, toName }) => store.save({
        kind: 'payments', id: newId(), parties: [user.id, to],
        value: { from: user.id, to, amount, note, status: 'pending', date: new Date().toISOString(), ...(reference && { reference }) },
        activity: { type: 'payment', text: `recorded a transfer of ${money(amount)} to ${toName}` },
      })),

      // Only a transfer that arrived counts for the round
      answerPayment: safe(({ id, ...payment }, arrived, forRound) => store.save({
        kind: 'payments', id, parties: [user.id, payment.from], raises: arrived && forRound ? user.id : undefined,
        value: { ...payment, status: arrived ? 'completed' : 'failed' },
        activity: { type: 'payment', text: arrived ? `confirmed that ${money(payment.amount)} arrived` : `did not receive ${money(payment.amount)}` },
      })),

      takeBackPayment: safe(({ id, ...payment }) => store.save({
        kind: 'payments', id, parties: [user.id, payment.to], value: null,
        activity: { type: 'payment', text: `took back the record of ${money(payment.amount)}` },
      })),

      saveRound: safe(store.saveRound),
      readNotifications: safe(() => store.setSeen(new Date().toISOString())),
      getFile: store.getFile,
      reset: store.reset,
    }
  }, [store, user.id])

  const value = useMemo(() => {
    if (!data) return null
    const people = Object.fromEntries(toList(data.people).map(p => [p.id, { ...p, avatar: initials(p.name), online: Boolean(data.online[p.id]) }]))
    const payments = toList(data.payments).filter(p => people[p.from] || people[p.to]).filter(p => p.from !== 'bank' && p.to !== 'bank').sort((a, b) => b.date.localeCompare(a.date))
    const done = payments.filter(p => p.status === 'completed')
    const sum = list => list.reduce((total, p) => total + p.amount, 0)
    const moneyIn = sum(done.filter(p => p.to === user.id))
    const moneyOut = sum(done.filter(p => p.from === user.id))
    const activity = toList(data.activity).sort((a, b) => b.at.localeCompare(a.at))
    const notifications = activity.filter(a => a.by !== user.id)
    const person = id => people[id] ?? { id, name: 'Former member', company: 'Former member', avatar: '?' }

    return {
      ...actions,
      live: store.live,
      person,
      others: Object.values(people).filter(p => p.id !== user.id).sort((a, b) => b.online - a.online || a.name.localeCompare(b.name)),
      meetings: toList(data.meetings).sort((a, b) => a.start.localeCompare(b.start)),
      documents: toList(data.documents).map(d => ({ signatures: {}, ...d })).sort((a, b) => b.date.localeCompare(a.date)),
      payments,
      deals: toList(data.rounds).filter(r => people[r.id]).map(r => ({ ...r, company: people[r.id].company, raised: sum(Object.values(data.raised[r.id] ?? {})) })),
      activity,
      notifications,
      unread: notifications.filter(n => n.at > (data.seen ?? '')).length,
      moneyIn,
      moneyOut,
    }
  }, [data, user.id, actions, store])

  if (failed) return <p className="loading" role="alert">Your data could not be loaded. Check your connection and reload the page.</p>
  if (!value) return <p className="loading" role="status">Loading your data</p>

  return (
    <DataContext.Provider value={value}>
      {children}
      {notSaved && (
        <div className="notice" role="alert">
          That was not saved. Check your connection and try again.
          <button type="button" onClick={() => setNotSaved(false)}>Close</button>
        </div>
      )}
    </DataContext.Provider>
  )
}
