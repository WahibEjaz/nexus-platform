import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { DEMO } from '../config'
import { createDemoStore } from '../data/demoStore'
import { DEMO_PEOPLE, DEMO_USERS } from '../data/seed'
import { initials } from '../lib/format'
import { isRightCode } from '../lib/totp'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

const keep = {
  get: key => { try { return localStorage.getItem(key) } catch { return null } },
  set: (key, value) => { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value) } catch { /* storage is off */ } },
}

// Firebase is big, so people who only try the demo never load it
const online = () => Promise.all([import('../data/firebase'), import('../data/onlineStore')]).then(([account, { createOnlineStore }]) => ({ ...account, createOnlineStore }))

const demoUser = id => DEMO_PEOPLE[id] && { id, ...DEMO_PEOPLE[id], avatar: initials(DEMO_PEOPLE[id].name) }

export function AuthProvider({ children }) {
  const [demo, setDemo] = useState(() => (DEMO ? keep.get('nexus-demo-user') : null))   // the id of a demo person
  const [account, setAccount] = useState(undefined)                      // undefined until Firebase answers
  const [createStore, setCreateStore] = useState(null)
  const [verified, setVerified] = useState(() => keep.get('nexus-verified')) // the account that entered its code here

  useEffect(() => {
    if (demo) return
    let stop
    let left = false
    online()
      .then(({ watchAccount, createOnlineStore }) => {
        if (left) return
        setCreateStore(() => createOnlineStore)
        stop = watchAccount(found => { setAccount(found); keep.set('nexus-account', found ? 'yes' : null) })
      })
      .catch(() => setAccount(null)) // offline
    return () => { left = true; stop?.() }
  }, [demo])

  const accountId = account?.id
  const store = useMemo(() => {
    if (demo) return createDemoStore(demo)
    return accountId && createStore ? createStore(accountId) : null
  }, [demo, accountId, createStore])

  const pickDemo = id => { keep.set('nexus-demo-user', id); setDemo(id) }

  let status = 'out'
  if (demo) status = 'in'
  else if (account === undefined) status = keep.get('nexus-account') ? 'loading' : 'out'
  else if (account?.broken) status = 'broken'
  else if (account && !account.profile) status = 'profile'
  else if (account?.private.twoStep && verified !== account.id) status = 'code'
  else if (account) status = 'in'

  const value = {
    status,
    isDemo: Boolean(demo),
    user: demo ? demoUser(demo) : account?.profile && { id: account.id, email: account.email, ...account.profile, avatar: initials(account.profile.name) },
    store,
    suggestedName: account?.suggestedName ?? '',

    startDemo: role => pickDemo(DEMO_USERS[role]),
    switchRole: () => pickDemo(Object.values(DEMO_USERS).find(id => id !== demo)),

    signIn: async details => (await online()).signIn(details),
    signUp: async details => (await online()).signUp(details),
    sendReset: async email => (await online()).sendReset(email),
    saveProfile: async profile => (await online()).saveProfile(profile),
    logout: async () => {
      if (demo) { pickDemo(null); return }
      keep.set('nexus-verified', null)
      setVerified(null)
      await (await online()).logOut()
    },

    // Security
    twoStep: Boolean(account?.private?.twoStep),
    devices: Object.entries(account?.private?.sessions ?? {}).map(([id, d]) => ({ id, ...d, current: id === account.device })),
    enterCode: async code => {
      if (!await isRightCode(account.private.twoStep, code)) return false
      keep.set('nexus-verified', account.id)
      setVerified(account.id)
      return true
    },
    setTwoStep: async secret => {
      if (secret) { keep.set('nexus-verified', account.id); setVerified(account.id) }
      await (await online()).setTwoStep(secret)
    },
    changePassword: async (current, next) => (await online()).changePassword(current, next),
    logOutDevice: async id => (await online()).logOutDevice(id),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
