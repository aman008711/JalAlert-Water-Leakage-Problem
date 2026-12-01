import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Droplets, Mail, Lock, LogIn, ArrowRight, User, Shield, Building2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotification } from '../context/NotificationContext'
import { getApiErrorMessage, getDashboardPathByRole } from '../utils/constants'

const PORTAL_CONFIG = {
  citizen: {
    title: 'Citizen Portal Login',
    subtitle: 'Sign in to report water leakages and track your complaints',
    badge: 'Citizen Access',
    accentBg: 'from-blue-700 to-sky-500',
    buttonBg: 'bg-blue-700 hover:bg-blue-800 shadow-blue-600/20',
    Icon: Droplets,
    allowRegister: true
  },
  admin: {
    title: 'Admin Portal Login',
    subtitle: 'Sign in to manage complaints, assign workers, and monitor city operations',
    badge: 'Administrator',
    accentBg: 'from-slate-900 to-blue-800',
    buttonBg: 'bg-slate-900 hover:bg-blue-950 shadow-slate-900/20',
    buttonLabel: 'Admin',
    Icon: Shield,
    allowRegister: false
  },
  municipal_admin: {
    title: 'Municipal Administrator Login',
    subtitle: 'Sign in to govern municipal administrators and inspect city-wide operations',
    badge: 'Municipal Administrator',
    accentBg: 'from-indigo-900 to-blue-800',
    buttonBg: 'bg-indigo-800 hover:bg-indigo-900 shadow-indigo-900/20',
    buttonLabel: 'Municipal Admin',
    Icon: Building2,
    allowRegister: false
  }
}

export default function Login({ portal = 'citizen' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, municipalAdminLogin } = useAuth()
  const { notifySuccess, notifyError } = useNotification()

  const config = PORTAL_CONFIG[portal] || PORTAL_CONFIG.citizen
  const PortalIcon = config.Icon

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (!email.trim() || !password) {
      setErrorMessage('Please enter both email and password.')
      return
    }

    setIsLoading(true)
    try {
      const credentials =
        portal === 'admin'
          ? { identifier: email.trim(), password }
          : { email: email.trim(), password }
      const data =
        portal === 'municipal_admin'
          ? await municipalAdminLogin(credentials)
          : await login(credentials)
      notifySuccess(data?.message || 'Login successful')

      const role = data?.user?.role
      const defaultPath = getDashboardPathByRole(role)
      const fromPath = location.state?.from?.pathname

      if (role === 'municipal_admin' && fromPath?.startsWith('/municipal-admin')) {
        navigate(fromPath, { replace: true })
      } else if (role === 'admin' && fromPath?.startsWith('/admin')) {
        navigate(fromPath, { replace: true })
      } else if (
        role === 'citizen' &&
        fromPath &&
        !fromPath.startsWith('/admin') &&
        !fromPath.startsWith('/municipal-admin')
      ) {
        navigate(fromPath, { replace: true })
      } else {
        navigate(defaultPath, { replace: true })
      }
    } catch (error) {
      const message = getApiErrorMessage(error, 'Invalid email or password')
      setErrorMessage(message)
      notifyError(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-slate-200/90 shadow-xl shadow-blue-900/5 space-y-6">
        {/* Role Portal Switcher */}
        <div className="p-1 bg-slate-100 rounded-2xl grid grid-cols-3 text-xs font-bold">
          <Link
            to="/login"
            className={`py-2 rounded-xl flex items-center justify-center gap-1 transition ${
              portal === 'citizen'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" /> Citizen
          </Link>
          <Link
            to="/admin/login"
            className={`py-2 rounded-xl flex items-center justify-center gap-1 transition ${
              portal === 'admin'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Shield className="w-3.5 h-3.5" /> Admin
          </Link>
          <Link
            to="/municipal-admin/login"
            className={`py-2 rounded-xl flex items-center justify-center gap-1 transition ${
              portal === 'municipal_admin'
                ? 'bg-white text-indigo-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" /> Municipal
          </Link>
        </div>

        {/* Header */}
        <div className="text-center space-y-2">
          <div
            className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${config.accentBg} mx-auto flex items-center justify-center text-white shadow-md shadow-blue-500/20`}
          >
            <PortalIcon className="w-6 h-6" />
          </div>
          <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {config.badge}
          </span>
          <h2 className="text-2xl font-black text-slate-900">{config.title}</h2>
          <p className="text-xs text-slate-500">{config.subtitle}</p>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              {portal === 'admin' ? 'Email Address or Employee ID' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type={portal === 'admin' ? 'text' : 'email'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder={portal === 'admin' ? 'admin@jalalert.gov.in or EMP-1001' : 'name@example.com'}
                className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-white font-bold text-sm shadow-md transition disabled:opacity-60 cursor-pointer ${config.buttonBg}`}
          >
            {isLoading ? (
              <>
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Sign In to {config.buttonLabel || 'Citizen'} Portal</span>
              </>
            )}
          </button>
        </form>

        <div className="pt-5 border-t border-slate-100 text-center">
          {config.allowRegister ? (
            <p className="text-xs text-slate-500">
              Don't have an account yet?{' '}
              <Link
                to="/register"
                className="font-bold text-blue-700 hover:underline inline-flex items-center gap-0.5"
              >
                Register here <ArrowRight className="w-3 h-3" />
              </Link>
            </p>
          ) : portal === 'municipal_admin' ? (
            <p className="text-xs text-slate-500">
              First-time setup?{' '}
              <Link
                to="/municipal-admin/setup"
                className="font-bold text-indigo-700 hover:underline inline-flex items-center gap-0.5"
              >
                Initialize Municipal Admin <ArrowRight className="w-3 h-3" />
              </Link>
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              Restricted to authorized water board administrators.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
