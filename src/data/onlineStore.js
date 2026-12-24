// The real thing: data in Firebase, live for everybody who is part of it.
// Each person has their own copy under nexus/home, and one write updates every copy together.
import { get, onValue, push, ref, set, update } from 'firebase/database'
import { db } from './firebase'

const at = path => ref(db, `nexus/${path}`)

function toText(bytes) {
  let text = ''
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768))
  return btoa(text)
}

export function createOnlineStore(me) {
  return {
    live: true,

    watch(onData, onError) {
      const data = {}
      const parts = {
        people: 'people', rounds: 'rounds', raised: 'raised', online: 'online',
        home: `home/${me}`, seen: `private/${me}/seen`,
      }
      const stops = Object.entries(parts).map(([name, path]) => onValue(at(path), found => {
        data[name] = found.val() ?? (name === 'seen' ? '' : {})
        if (Object.keys(parts).every(part => part in data)) {
          const { home, ...rest } = data
          onData({ ...rest, meetings: home.meetings ?? {}, documents: home.documents ?? {}, payments: home.payments ?? {}, activity: home.activity ?? {}, opening: 0 })
        }
      }, onError))
      return () => stops.forEach(stop => stop())
    },

    save({ kind, id, value, parties, activity, raises }) {
      const event = push(at(`home/${me}/activity`)).key
      const changes = {}
      for (const person of parties) {
        changes[`home/${person}/${kind}/${id}`] = value
        changes[`home/${person}/activity/${event}`] = { ...activity, by: me, at: new Date().toISOString() }
      }
      if (raises) changes[`raised/${raises}/${id}`] = { by: me, amount: value.amount }
      return update(ref(db, 'nexus'), changes)
    },

    saveRound: round => set(at(`rounds/${me}`), round),
    setSeen: time => set(at(`private/${me}/seen`), time),

    putFile: (id, bytes, parties) => set(at(`files/${id}`), { owner: me, parties: Object.fromEntries(parties.map(p => [p, true])), data: toText(bytes) }),
    shareFile: (id, person) => set(at(`files/${id}/parties/${person}`), true),
    async getFile(id) {
      const text = atob((await get(at(`files/${id}/data`))).val())
      return Uint8Array.from(text, letter => letter.charCodeAt(0))
    },
  }
}
