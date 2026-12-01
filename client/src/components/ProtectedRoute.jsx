import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Droplets } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getDashboardPathByRole } from '../utils/constants'

function FullScreenLoader() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 px-4">
      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center animate-pulse">
        <Droplets className="w-6 h-6" />
      </div>
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
        <span className="animate-spin rounded-full h-4 w-4 border-2 border-blue-700 border-t-transparent"></span>
        <span>Verifying session...</span>
      </div>
    </div>
  )
}

export function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user, authLoading } = useAuth()
  const location = useLocation()

  if (authLoading) {
    return <FullScreenLoader />
  }

  if (!isAuthenticated || !user) {
    let loginPath = '/login'
    if (location.pathname.startsWith('/municipal-admin')) {
      loginPath = '/municipal-admin/login'
    } else if (location.pathname.startsWith('/admin')) {
      loginPath = '/admin/login'
    }
    return <Navigate to={loginPath} state={{ from: location }} replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathByRole(user.role)} replace />
  }

  return <Outlet />
}

export function GuestRoute() {
  const { isAuthenticated, user, authLoading } = useAuth()

  if (authLoading) {
    return <FullScreenLoader />
  }

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathByRole(user.role)} replace />
  }

  return <Outlet />
}
