import React, { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth, getRoleDashboardPath } from '../contexts/AuthContext'
import type { UserRole } from '../contexts/AuthContext'

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: UserRole
  requiredRoles?: UserRole[]
  redirectTo?: string
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  requiredRoles,
  redirectTo = '/login',
}) => {
  const {
    user,
    isAuthenticated,
    isLoading,
    refreshSession,
    checkSessionValidity,
    sessionExpiry,
  } = useAuth()
  const location = useLocation()

  useEffect(() => {
    if (isAuthenticated && sessionExpiry) {
      const fiveMinutes = 5 * 60 * 1000
      const timeUntilExpiry = new Date(sessionExpiry).getTime() - Date.now()
      if (timeUntilExpiry < fiveMinutes && timeUntilExpiry > 0) {
        void refreshSession()
      }
    }
  }, [isAuthenticated, sessionExpiry, refreshSession])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <div className="flex flex-col items-center space-y-3">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-[var(--accent)] border-t-transparent" />
          <p className="text-sm text-[var(--text-muted)]">Verifying session...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user || !checkSessionValidity()) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={getRoleDashboardPath(user.role)} replace />
  }

  if (requiredRoles && !requiredRoles.includes(user.role)) {
    return <Navigate to={getRoleDashboardPath(user.role)} replace />
  }

  return <>{children}</>
}

export default ProtectedRoute

export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute requiredRole="admin">{children}</ProtectedRoute>
)

export const AgentRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute requiredRole="agent">{children}</ProtectedRoute>
)

export const ClientRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute requiredRole="client">{children}</ProtectedRoute>
)

export const MultiRoleRoute: React.FC<{
  children: React.ReactNode
  roles: UserRole[]
}> = ({ children, roles }) => <ProtectedRoute requiredRoles={roles}>{children}</ProtectedRoute>

export const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated, isLoading, checkSessionValidity } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
        <div className="flex flex-col items-center space-y-3">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-[var(--accent)] border-t-transparent" />
          <p className="text-sm text-[var(--text-muted)]">Loading...</p>
        </div>
      </div>
    )
  }

  if (isAuthenticated && user && checkSessionValidity()) {
    return <Navigate to={getRoleDashboardPath(user.role)} replace />
  }

  return <>{children}</>
}
