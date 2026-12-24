import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { createSeed, CONTACTS, OPENING_BALANCE } from './seed'
import { money } from '../lib/format'

// One shared copy of the data for both roles. What the investor does, the entrepreneur sees after
// switching role. It is saved in the browser, and starts again after two weeks so the dates stay fresh.

const KEY = 'nexus-data-2'
const TWO_WEEKS = 14 * 24 * 60 * 60 * 1000
const DataContext = createContext(null)

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved && Date.now() - new Date(saved.createdAt) < TWO_WEEKS) return saved
  } catch { /* nothing saved, or storage is off */ }
  return createSeed()
}

const newId = () => crypto.randomUUID?.() ?? String(Date.now() + Math.random())

// Uploaded files stay in memory only. A browser cannot keep them in localStorage.
const files = new Map()
export const getFile = id => files.get(id)

export function DataProvider({ children }) {
  const { user } = useAuth()
  const [data, setData] = useState(load)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { /* storage is off */ }
  }, [data])

  // Changes the data and tells the other people about it
  const change = useCallback((update, activity) => {
    setData(old => {
      const next = { ...old, ...update(old) }
      if (activity) next.activity = [{ id: newId(), at: new Date().toISOString(), by: user.name, ...activity }, ...old.activity]
      return next
    })
  }, [user])

  const actions = useMemo(() => ({
    requestMeeting({ title, to, start, minutes }) {
      const end = new Date(new Date(start).getTime() + minutes * 60000).toISOString()
      change(
        old => ({ meetings: [...old.meetings, { id: newId(), title, start, end, status: 'pending', from: user.name, to }] }),
        { type: 'meeting', text: `asked for a meeting: ${title}`, to: [to] },
      )
    },

    answerMeeting(meeting, status) {
      const words = { confirmed: 'accepted', declined: 'declined', cancelled: 'cancelled' }
      change(
        old => ({ meetings: status === 'cancelled' ? old.meetings.filter(m => m.id !== meeting.id) : old.meetings.map(m => (m.id === meeting.id ? { ...m, status } : m)) }),
        { type: 'meeting', text: `${words[status]} ${meeting.title}`, to: [meeting.from === user.name ? meeting.to : meeting.from] },
      )
    },

    uploadDocuments(list) {
      const added = list.map(file => {
        const id = newId()
        files.set(id, URL.createObjectURL(file))
        const size = file.size > 1048576 ? `${(file.size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`
        return { id, name: file.name, size, status: 'draft', date: new Date().toISOString(), parties: CONTACTS.slice(0, 2).map(c => c.name), signatures: {}, uploaded: true }
      })
      const other = CONTACTS.slice(0, 2).find(c => c.name !== user.name).name
      change(
        old => ({ documents: [...added, ...old.documents] }),
        { type: 'document', text: added.length === 1 ? `uploaded ${added[0].name}` : `uploaded ${added.length} documents`, to: [other] },
      )
      return added[0]
    },

    submitDocument(doc) {
      change(
        old => ({ documents: old.documents.map(d => (d.id === doc.id ? { ...d, status: 'review' } : d)) }),
        { type: 'document', text: `sent ${doc.name} for review`, to: doc.parties.filter(p => p !== user.name) },
      )
    },

    signDocument(doc, image) {
      const signatures = { ...doc.signatures, [user.name]: image }
      const status = doc.parties.every(p => signatures[p]) ? 'signed' : 'review'
      change(
        old => ({ documents: old.documents.map(d => (d.id === doc.id ? { ...d, signatures, status } : d)) }),
        { type: 'document', text: `signed ${doc.name.replace('.pdf', '')}`, to: doc.parties.filter(p => p !== user.name) },
      )
    },

    pay({ from, to, amount, note }) {
      const receivers = CONTACTS.filter(c => c.company === to && c.name !== user.name).map(c => c.name)
      const own = to === user.company
      change(
        old => ({
          payments: [{ id: newId(), amount, from, to, status: 'completed', date: new Date().toISOString(), note }, ...old.payments],
          deals: own ? old.deals : old.deals.map(d => (d.company === to ? { ...d, raised: d.raised + amount } : d)),
        }),
        { type: 'payment', text: own ? `added ${money(amount)} to the wallet` : `sent ${money(amount)} to ${to}`, to: receivers },
      )
    },

    readNotifications() {
      setData(old => ({ ...old, read: { ...old.read, [user.name]: new Date().toISOString() } }))
    },

    reset() {
      setData(createSeed())
    },
  }), [change, user])

  const value = useMemo(() => {
    if (!user) return { ...actions }
    const mine = data.payments.filter(p => p.from === user.company || p.to === user.company)
    const done = mine.filter(p => p.status === 'completed')
    const sum = list => list.reduce((total, p) => total + p.amount, 0)
    const moneyIn = sum(done.filter(p => p.to === user.company))
    const moneyOut = sum(done.filter(p => p.from === user.company))
    const notifications = data.activity.filter(a => a.to.includes(user.name))
    const lastRead = data.read[user.name] ?? ''
    return {
      ...actions,
      meetings: data.meetings.filter(m => m.from === user.name || m.to === user.name).sort((a, b) => a.start.localeCompare(b.start)),
      documents: data.documents,
      payments: mine,
      deals: data.deals,
      activity: data.activity.filter(a => a.by === user.name || a.to.includes(user.name)),
      notifications,
      unread: notifications.filter(n => n.at > lastRead).length,
      balance: OPENING_BALANCE[user.company] + moneyIn - moneyOut,
      moneyIn,
      moneyOut,
    }
  }, [data, user, actions])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export const useData = () => useContext(DataContext)
