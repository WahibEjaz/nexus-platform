import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

// Mock users for development
const MOCK_USERS = [
  { id: '1', name: 'Alexandra Chen', email: 'investor@nexus.com', role: 'investor',      avatar: 'AC', company: 'Apex Ventures' },
  { id: '2', name: 'Marcus Webb',    email: 'founder@nexus.com',  role: 'entrepreneur',  avatar: 'MW', company: 'TechFlow Inc.' },
]

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('nexus-user')
    return saved ? JSON.parse(saved) : null
  })

  const login = ({ email, password }) => {
    const found = MOCK_USERS.find(u => u.email === email)
    if (found && password.length >= 6) {
      setUser(found)
      localStorage.setItem('nexus-user', JSON.stringify(found))
      return { success: true }
    }
    return { success: false, error: 'Invalid credentials' }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('nexus-user')
  }

  const switchRole = () => {
    const next = MOCK_USERS.find(u => u.id !== user?.id)
    if (next) {
      setUser(next)
      localStorage.setItem('nexus-user', JSON.stringify(next))
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, switchRole, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
