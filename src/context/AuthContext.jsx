import { createContext, useContext, useState } from 'react'
import { DEMO_PASSWORD, USERS } from '../data/seed'

// There is no server behind this demo, so it knows two accounts and keeps you signed in on this browser.

const KEY = 'nexus-user'
const AuthContext = createContext(null)

function savedUser() {
  try {
    const saved = localStorage.getItem(KEY)
    return USERS.find(u => u.id === saved) ?? null
  } catch { return null }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(savedUser)

  const signIn = next => {
    setUser(next)
    try {
      if (next) localStorage.setItem(KEY, next.id)
      else localStorage.removeItem(KEY)
    } catch { /* storage is off */ }
  }

  const login = ({ email, password }) => {
    const found = USERS.find(u => u.email === email.trim().toLowerCase())
    if (!found || password !== DEMO_PASSWORD) return false
    signIn(found)
    return true
  }

  const value = {
    user,
    login,
    loginAs: role => signIn(USERS.find(u => u.role === role)),
    logout: () => signIn(null),
    switchRole: () => signIn(USERS.find(u => u.id !== user.id)),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
