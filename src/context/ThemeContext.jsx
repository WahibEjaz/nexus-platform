import { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  // index.html already chose the theme, from the last visit or from the device
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme)

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    try { localStorage.setItem('nexus-theme', next) } catch { /* storage is off */ }
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)
