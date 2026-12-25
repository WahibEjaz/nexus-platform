// Everything that talks to Firebase for the account: sign up, log in, password, two-step login and devices.
import { initializeApp } from 'firebase/app'
import {
  connectAuthEmulator, createUserWithEmailAndPassword, EmailAuthProvider, getAuth, onAuthStateChanged,
  reauthenticateWithCredential, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updatePassword, updateProfile,
} from 'firebase/auth'
import {
  connectDatabaseEmulator, forceWebSockets, getDatabase, onDisconnect, onValue, ref, remove, serverTimestamp,
  set, update,
} from 'firebase/database'

// These values are public by design. The rules in database.rules.json protect the data.
const app = initializeApp({
  apiKey: 'AIzaSyCjsXRdp0PQ-CbwcXna9OaHeKJXfI6kKsQ',
  authDomain: 'codealpha-taskmanager.firebaseapp.com',
  projectId: 'codealpha-taskmanager',
  appId: '1:189100281013:web:40d7ea8a414e7cb69c82fc',
  databaseURL: 'https://codealpha-taskmanager-default-rtdb.firebaseio.com',
})

export const auth = getAuth(app)
// WebSockets only. The other way in loads scripts from outside, and the Content-Security-Policy refuses those.
forceWebSockets()
export const db = getDatabase(app)

// For tests on your own computer: VITE_EMULATOR=1 npm run dev
if (import.meta.env.VITE_EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectDatabaseEmulator(db, '127.0.0.1', 9000)
}

const at = path => ref(db, `nexus/${path}`)

/* ---- This device ---- */

function deviceId() {
  try {
    const saved = localStorage.getItem('nexus-device') ?? crypto.randomUUID()
    localStorage.setItem('nexus-device', saved)
    return saved
  } catch { return 'unknown' }
}

export function deviceName() {
  const agent = navigator.userAgent
  const browser = /Edg\//.test(agent) ? 'Edge' : /Firefox\//.test(agent) ? 'Firefox' : /Chrome\//.test(agent) ? 'Chrome' : /Safari\//.test(agent) ? 'Safari' : 'Browser'
  const system = /Android/.test(agent) ? 'Android' : /iPhone/.test(agent) ? 'iPhone' : /iPad/.test(agent) ? 'iPad' : /Windows/.test(agent) ? 'Windows' : /Mac/.test(agent) ? 'Mac' : 'Linux'
  return `${browser} on ${system}`
}

/* ---- Who is logged in ---- */

let creating = false // true between a new account and its profile

// Calls onChange with null, or with { id, email, suggestedName, profile, private, device }
export function watchAccount(onChange) {
  let stops = []
  const stopAll = () => { stops.forEach(stop => stop()); stops = [] }

  const stopAuth = onAuthStateChanged(auth, user => {
    stopAll()
    if (!user) { onChange(null); return }

    const device = deviceId()
    const mine = at(`private/${user.uid}/sessions/${device}`)
    const account = { id: user.uid, email: user.email, device }
    let registered = false

    const tell = () => {
      if (creating && !account.profile) return
      if ('profile' in account && 'private' in account) onChange({ ...account, suggestedName: user.displayName ?? '' })
    }
    const refused = () => onChange({ ...account, broken: true })

    stops.push(onValue(at(`people/${user.uid}`), found => { account.profile = found.val(); tell() }, refused))
    stops.push(onValue(at(`private/${user.uid}`), found => {
      account.private = found.val() ?? {}
      // Another device pressed "Log out" for this one
      if (registered && !account.private.sessions?.[device]) { signOut(auth); return }
      tell()
    }, refused))
    set(mine, { name: deviceName(), at: serverTimestamp() }).then(() => { registered = true }).catch(() => {})

    // Other people can see who is online. Firebase clears it when the connection drops.
    const online = at(`online/${user.uid}`)
    stops.push(onValue(ref(db, '.info/connected'), found => {
      if (found.val()) onDisconnect(online).remove().then(() => set(online, true)).catch(() => {})
    }))
  })

  return () => { stopAll(); stopAuth() }
}

export const signIn = ({ email, password }) => signInWithEmailAndPassword(auth, email, password)

export async function signUp({ name, company, role, email, password }) {
  creating = true
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, password)
    await Promise.all([updateProfile(user, { displayName: name }), saveProfile({ name, company, role })])
  } finally { creating = false }
}

export const saveProfile = ({ name, company, role }) => set(at(`people/${auth.currentUser.uid}`), { name, company, role })
export const sendReset = email => sendPasswordResetEmail(auth, email)

export async function logOut() {
  const { uid } = auth.currentUser
  await Promise.allSettled([remove(at(`online/${uid}`)), remove(at(`private/${uid}/sessions/${deviceId()}`))])
  await signOut(auth)
}

/* ---- Security ---- */

export async function changePassword(current, next) {
  const user = auth.currentUser
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, current))
  await updatePassword(user, next)
}

export const setTwoStep = secret => update(at(`private/${auth.currentUser.uid}`), { twoStep: secret })
export const logOutDevice = device => remove(at(`private/${auth.currentUser.uid}/sessions/${device}`))
