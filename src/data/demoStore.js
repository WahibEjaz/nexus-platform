// The demo keeps everything in this browser. It has the same actions as onlineStore.js.
import { createSeed, DEMO_OPENING, DEMO_PEOPLE } from './seed'
import { samplePdf } from '../lib/pdf'

const KEY = 'nexus-demo'
const TWO_WEEKS = 14 * 24 * 60 * 60 * 1000 // then it starts again, so the dates stay fresh

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    if (saved && Date.now() - new Date(saved.createdAt) < TWO_WEEKS) return saved
  } catch { /* nothing saved, or storage is off */ }
  return createSeed()
}

let data = load()
const listeners = new Set()

function change(edit) {
  data = structuredClone(data)
  edit(data)
  try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { /* storage is full or off */ }
  listeners.forEach(tell => tell())
}

/* ---- Uploaded files. localStorage is too small for them. ---- */

function files(mode, use) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('nexus-demo', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('files')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const request = use(open.result.transaction('files', mode).objectStore('files'))
      request.onsuccess = () => { resolve(request.result); open.result.close() }
      request.onerror = () => { reject(request.error); open.result.close() }
    }
  })
}

const only = (group, keep) => Object.fromEntries(Object.entries(group).filter(([, value]) => keep(value)))

export function createDemoStore(me) {
  const view = () => ({
    people: DEMO_PEOPLE,
    online: Object.fromEntries(Object.keys(DEMO_PEOPLE).map(id => [id, true])),
    meetings: only(data.meetings, m => m.from === me || m.to === me),
    documents: only(data.documents, d => d.parties[me]),
    payments: only(data.payments, p => p.from === me || p.to === me),
    activity: only(data.activity, a => a.by === me || a.to.includes(me)),
    rounds: data.rounds,
    raised: data.raised,
    seen: data.seen[me],
    opening: DEMO_OPENING[me] ?? 0,
  })

  return {
    live: false,

    watch(onData) {
      const tell = () => onData(view())
      listeners.add(tell)
      tell()
      return () => listeners.delete(tell)
    },

    // Saves one meeting, document or payment for everybody who is part of it
    async save({ kind, id, value, parties, activity, raises }) {
      change(d => {
        if (value) d[kind][id] = value
        else delete d[kind][id]
        if (raises) (d.raised[raises] ??= {})[id] = { by: me, amount: value.amount }
        d.activity[crypto.randomUUID()] = { ...activity, by: me, at: new Date().toISOString(), to: parties.filter(p => p !== me) }
      })
    },

    async saveRound(round) { change(d => { d.rounds[me] = round }) },
    async setSeen(time) { change(d => { d.seen[me] = time }) },

    putFile: (id, bytes) => files('readwrite', store => store.put(bytes, id)),
    async shareFile() { /* both people are in the same browser */ },
    async getFile(id) {
      const doc = data.documents[id]
      if (doc?.sample) return samplePdf(doc.name)
      return files('readonly', store => store.get(id))
    },

    reset() {
      data = createSeed()
      change(() => {})
      files('readwrite', store => store.clear()).catch(() => {})
    },
  }
}
