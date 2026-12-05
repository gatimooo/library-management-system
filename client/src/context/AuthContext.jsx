import { createContext, useContext, useState } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)
const STORAGE_KEY = 'auth'

function setAuthHeader(token) {
  if (token) axios.defaults.headers.common.Authorization = `Bearer ${token}`
  else delete axios.defaults.headers.common.Authorization
}

function loadAuth() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved?.token) {
      setAuthHeader(saved.token)
      return saved
    }
  } catch {
    // corrupt or unavailable storage: start logged out
  }
  return { token: null, user: null }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(loadAuth)

  // Called by the Login/Register pages after the API returns a JWT
  const saveSession = (token, user) => {
    const next = { token, user }
    setAuthHeader(token)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setAuth(next)
  }

  const logout = () => {
    setAuthHeader(null)
    localStorage.removeItem(STORAGE_KEY)
    setAuth({ token: null, user: null })
  }

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        isAuthenticated: !!auth.token,
        saveSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
