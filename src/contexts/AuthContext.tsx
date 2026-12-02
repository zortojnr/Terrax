import { createContext, use, useState, useEffect, useCallback } from 'react'
import type { ReactNode } from 'react'

export type UserRole = 'admin' | 'agent' | 'client'

export type Permission =
  | 'users.create'
  | 'users.read'
  | 'users.update'
  | 'users.delete'
  | 'properties.create'
  | 'properties.read'
  | 'properties.update'
  | 'properties.delete'
  | 'clients.create'
  | 'clients.read'
  | 'clients.update'
  | 'clients.delete'
  | 'analytics.read'
  | 'settings.update'
  | 'marketing.manage'

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  permissions: Permission[]
  lastActivity: Date
}

export interface RegisterData {
  firstName: string
  lastName: string
  email: string
  password: string
  role: Exclude<UserRole, 'admin'>
}

export interface AuthContextType {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  sessionExpiry: Date | null
  login: (email: string, password: string) => Promise<User>
  register: (userData: RegisterData) => Promise<User>
  logout: () => void
  updateUser: (userData: Partial<User>) => void
  hasPermission: (permission: Permission) => boolean
  refreshSession: () => Promise<void>
  checkSessionValidity: () => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = use(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    'users.create',
    'users.read',
    'users.update',
    'users.delete',
    'properties.create',
    'properties.read',
    'properties.update',
    'properties.delete',
    'clients.create',
    'clients.read',
    'clients.update',
    'clients.delete',
    'analytics.read',
    'settings.update',
    'marketing.manage',
  ],
  agent: [
    'properties.create',
    'properties.read',
    'properties.update',
    'properties.delete',
    'clients.create',
    'clients.read',
    'clients.update',
    'clients.delete',
    'analytics.read',
    'marketing.manage',
  ],
  client: ['properties.read', 'clients.read'],
}

const SESSION_TIMEOUT = 30 * 60 * 1000
const USER_PROFILE_KEY = 'terrax_user_profile'

function isValidRole(value: unknown): value is UserRole {
  return value === 'admin' || value === 'agent' || value === 'client'
}

function buildDemoUser(email: string, role: UserRole, firstName?: string, lastName?: string): User {
  return {
    id: role === 'admin' ? '1' : role === 'agent' ? '2' : '3',
    email,
    firstName: firstName || (role === 'admin' ? 'Admin' : role === 'agent' ? 'Elena' : 'Jordan'),
    lastName: lastName || (role === 'admin' ? 'Director' : role === 'agent' ? 'Vance' : 'Taylor'),
    role,
    permissions: ROLE_PERMISSIONS[role],
    lastActivity: new Date(),
  }
}

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [sessionExpiry, setSessionExpiry] = useState<Date | null>(null)

  const clearAuthStorage = useCallback(() => {
    try {
      localStorage.removeItem('token')
      localStorage.removeItem('role')
      localStorage.removeItem('sessionExpiry')
      localStorage.removeItem(USER_PROFILE_KEY)
    } catch {
      // ignore storage errors
    }
  }, [])

  const logout = useCallback(() => {
    clearAuthStorage()
    setUser(null)
    setToken(null)
    setSessionExpiry(null)
  }, [clearAuthStorage])

  const checkSessionValidity = useCallback((): boolean => {
    if (!sessionExpiry) return false
    return new Date() < sessionExpiry
  }, [sessionExpiry])

  const refreshSession = useCallback((): Promise<void> => {
    if (!user || !token) return Promise.resolve()
    const newExpiry = new Date(Date.now() + SESSION_TIMEOUT)
    setSessionExpiry(newExpiry)
    try {
      localStorage.setItem('sessionExpiry', newExpiry.toISOString())
    } catch {
      // ignore
    }
    setUser({ ...user, lastActivity: new Date() })
    return Promise.resolve()
  }, [user, token])

  const hasPermission = useCallback(
    (permission: Permission): boolean => {
      if (!user) return false
      return user.permissions.includes(permission)
    },
    [user]
  )

  useEffect(() => {
    const interval = setInterval(() => {
      if (user && !checkSessionValidity()) {
        logout()
      }
    }, 60000)
    return () => clearInterval(interval)
  }, [user, checkSessionValidity, logout])

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('token')
      const storedRole = localStorage.getItem('role')
      const storedExpiry = localStorage.getItem('sessionExpiry')
      const storedProfile = localStorage.getItem(USER_PROFILE_KEY)

      if (storedToken && isValidRole(storedRole) && storedExpiry) {
        const expiry = new Date(storedExpiry)
        if (!Number.isNaN(expiry.getTime()) && new Date() < expiry) {
          let restoredUser: User | null = null
          if (storedProfile) {
            const parsed: unknown = JSON.parse(storedProfile)
            if (
              typeof parsed === 'object' &&
              parsed !== null &&
              typeof (parsed as User).email === 'string' &&
              typeof (parsed as User).firstName === 'string' &&
              isValidRole((parsed as User).role)
            ) {
              const p = parsed as User
              restoredUser = {
                ...p,
                permissions: ROLE_PERMISSIONS[p.role],
                lastActivity: new Date(),
              }
            }
          }
          if (!restoredUser) {
            const defaultEmail = `${storedRole}@demo.com`
            restoredUser = buildDemoUser(defaultEmail, storedRole)
          }
          setUser(restoredUser)
          setToken(storedToken)
          setSessionExpiry(expiry)
        } else {
          clearAuthStorage()
        }
      }
    } catch {
      clearAuthStorage()
    } finally {
      setIsLoading(false)
    }
  }, [clearAuthStorage])

  const persistSession = (nextUser: User, nextToken: string, expiry: Date) => {
    try {
      localStorage.setItem('token', nextToken)
      localStorage.setItem('role', nextUser.role)
      localStorage.setItem('sessionExpiry', expiry.toISOString())
      localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(nextUser))
    } catch {
      // ignore storage errors
    }
  }

  const login = async (email: string, password: string): Promise<User> => {
    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.')
    }
    if (!password || password.length < 3) {
      throw new Error('Please enter your password (minimum 3 characters).')
    }

    setIsLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 450))

      let role: UserRole = 'client'
      if (cleanEmail.includes('admin')) role = 'admin'
      else if (cleanEmail.includes('agent')) role = 'agent'

      const expiry = new Date(Date.now() + SESSION_TIMEOUT)
      const nextUser = buildDemoUser(cleanEmail, role)
      const nextToken = btoa(
        JSON.stringify({
          userId: nextUser.id,
          email: nextUser.email,
          role: nextUser.role,
          exp: expiry.getTime(),
        })
      )

      persistSession(nextUser, nextToken, expiry)
      setUser(nextUser)
      setToken(nextToken)
      setSessionExpiry(expiry)
      return nextUser
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (userData: RegisterData): Promise<User> => {
    const cleanEmail = userData.email.trim().toLowerCase()
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.')
    }
    if (!userData.password || userData.password.length < 6) {
      throw new Error('Password must be at least 6 characters.')
    }
    // Enforce least privilege: self-registration cannot create admin accounts
    const safeRole: UserRole = userData.role === 'agent' ? 'agent' : 'client'

    setIsLoading(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 450))

      const expiry = new Date(Date.now() + SESSION_TIMEOUT)
      const nextUser: User = {
        id: `usr-${Date.now()}`,
        email: cleanEmail,
        firstName: userData.firstName.trim(),
        lastName: userData.lastName.trim(),
        role: safeRole,
        permissions: ROLE_PERMISSIONS[safeRole],
        lastActivity: new Date(),
      }
      const nextToken = btoa(
        JSON.stringify({
          userId: nextUser.id,
          email: nextUser.email,
          role: nextUser.role,
          exp: expiry.getTime(),
        })
      )

      persistSession(nextUser, nextToken, expiry)
      setUser(nextUser)
      setToken(nextToken)
      setSessionExpiry(expiry)
      return nextUser
    } finally {
      setIsLoading(false)
    }
  }

  const updateUser = (userData: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null
      const updated = { ...prev, ...userData }
      try {
        localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(updated))
      } catch {
        // ignore
      }
      return updated
    })
  }

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!user && !!token && checkSessionValidity(),
    isLoading,
    sessionExpiry,
    login,
    register,
    logout,
    updateUser,
    hasPermission,
    refreshSession,
    checkSessionValidity,
  }

  return <AuthContext value={value}>{children}</AuthContext>
}

export const getRoleDashboardPath = (role: UserRole): string => {
  switch (role) {
    case 'admin':
      return '/admin/dashboard'
    case 'agent':
      return '/agent/dashboard'
    case 'client':
    default:
      return '/client/dashboard'
  }
}

export const hasRole = (userRole: UserRole | undefined, requiredRole: UserRole): boolean => {
  return userRole === requiredRole
}

export const hasAnyRole = (userRole: UserRole | undefined, requiredRoles: UserRole[]): boolean => {
  return requiredRoles.includes(userRole as UserRole)
}
