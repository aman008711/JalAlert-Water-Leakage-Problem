import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import {
  authAPI,
  municipalAdminAPI,
  getStoredToken,
  setStoredToken,
  removeStoredToken,
  setUnauthorizedHandler
} from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => getStoredToken())
  const [authLoading, setAuthLoading] = useState(() => Boolean(getStoredToken()))

  const clearSession = useCallback(() => {
    removeStoredToken()
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(clearSession)
  }, [clearSession])

  // Verify existing token on initial load / page refresh
  useEffect(() => {
    let active = true

    const verifySession = async () => {
      const stored = getStoredToken()
      if (!stored) {
        if (active) setAuthLoading(false)
        return
      }

      try {
        const { data } = await authAPI.getMe()
        if (active && data?.success) {
          setUser(data.user)
          setToken(stored)
        } else if (active) {
          clearSession()
        }
      } catch {
        if (active) {
          clearSession()
        }
      } finally {
        if (active) {
          setAuthLoading(false)
        }
      }
    }

    verifySession()

    return () => {
      active = false
    }
  }, [clearSession])

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials)
    if (data?.token && data?.user) {
      setStoredToken(data.token)
      setToken(data.token)
      setUser(data.user)
    }
    return data
  }

  const municipalAdminLogin = async (credentials) => {
    const { data } = await municipalAdminAPI.login(credentials)
    if (data?.token && data?.user) {
      setStoredToken(data.token)
      setToken(data.token)
      setUser(data.user)
    }
    return data
  }

  const setupMunicipalAdmin = async (payload) => {
    const { data } = await municipalAdminAPI.setupInitialAccount(payload)
    if (data?.token && data?.user) {
      setStoredToken(data.token)
      setToken(data.token)
      setUser(data.user)
    }
    return data
  }

  const register = async (payload) => {
    const { data } = await authAPI.register(payload)
    if (data?.token && data?.user) {
      setStoredToken(data.token)
      setToken(data.token)
      setUser(data.user)
    }
    return data
  }

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        authLoading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        isMunicipalAdmin: user?.role === 'municipal_admin',
        login,
        municipalAdminLogin,
        setupMunicipalAdmin,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
