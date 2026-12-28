import React, { createContext, useContext, useEffect, useState } from 'react'
import { authService, type UserProfile } from '@/services/auth'

interface AuthContextType {
  user: UserProfile | null
  loading: boolean
  isAuthenticated: boolean
  login: (email: string, pass: string) => Promise<UserProfile>
  register: (email: string, pass: string, name: string) => Promise<UserProfile>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(authService.getCurrentUser())
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    setUser(authService.getCurrentUser())
    setLoading(false)

    const unsubscribe = authService.onChange((updatedUser) => {
      setUser(updatedUser)
    })

    return () => {
      unsubscribe()
    }
  }, [])

  const login = async (email: string, pass: string) => {
    const logged = await authService.login(email, pass)
    setUser(logged)
    return logged
  }

  const register = async (email: string, pass: string, name: string) => {
    const registered = await authService.register(email, pass, name)
    setUser(registered)
    return registered
  }

  const logout = () => {
    authService.logout()
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}
