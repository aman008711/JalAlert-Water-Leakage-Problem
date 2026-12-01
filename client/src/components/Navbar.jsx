import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Droplets,
  Menu,
  X,
  Shield,
  Building2,
  User,
  PlusCircle,
  LayoutDashboard,
  FileText,
  Settings,
  LogIn,
  UserPlus,
  LogOut
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotification } from '../context/NotificationContext'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, isAdmin, isMunicipalAdmin, logout } = useAuth()
  const { notifySuccess } = useNotification()

  const publicLinks = [
    { name: 'Home', path: '/', icon: null },
    { name: 'Report Leakage', path: '/report', icon: PlusCircle, highlight: true },
    { name: 'Admin Portal', path: '/admin/login', icon: Shield },
    { name: 'Municipal Portal', path: '/municipal-admin/login', icon: Building2 }
  ]

  const citizenLinks = [
    { name: 'Home', path: '/', icon: null },
    { name: 'Citizen Dashboard', path: '/citizen/dashboard', icon: LayoutDashboard },
    { name: 'Report Leakage', path: '/report', icon: PlusCircle, highlight: true },
    { name: 'My Complaints', path: '/my-complaints', icon: FileText }
  ]

  const adminLinks = [
    { name: 'Home', path: '/', icon: null },
    { name: 'Admin Dashboard', path: '/admin/dashboard', icon: Shield },
    { name: 'All Complaints', path: '/admin/complaints', icon: Settings }
  ]

  const municipalAdminLinks = [
    { name: 'Home', path: '/', icon: null },
    { name: 'Municipal Dashboard', path: '/municipal-admin/dashboard', icon: Building2 }
  ]

  const navLinks = !isAuthenticated
    ? publicLinks
    : isMunicipalAdmin
      ? municipalAdminLinks
      : isAdmin
        ? adminLinks
        : citizenLinks

  const isActive = (path) => location.pathname === path

  const handleLogout = () => {
    const redirectTarget = isMunicipalAdmin ? '/municipal-admin/login' : '/login'
    logout()
    setIsOpen(false)
    notifySuccess('You have been signed out.')
    navigate(redirectTarget)
  }

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-900 via-blue-700 to-sky-500 flex items-center justify-center text-white shadow-sm shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Droplets className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-blue-950 flex items-center gap-1">
                Jal<span className="text-sky-600">Alert</span>
              </span>
              <span className="hidden sm:block text-[10px] uppercase font-bold tracking-widest text-slate-400">
                Water Leakage Portal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = isActive(link.path)
              if (link.highlight) {
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="ml-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 shadow-xs shadow-blue-600/30 transition-all hover:scale-[1.02]"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    {link.name}
                  </Link>
                )
              }
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? 'text-blue-700 bg-blue-50 font-bold'
                      : 'text-slate-600 hover:text-blue-900 hover:bg-slate-50'
                  }`}
                >
                  {link.name}
                </Link>
              )
            })}
          </nav>

          {/* Right User / Auth Controls */}
          <div className="hidden sm:flex items-center gap-3">
            {isAuthenticated && user ? (
              <>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700">
                  {isMunicipalAdmin ? (
                    <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                  ) : isAdmin ? (
                    <Shield className="w-3.5 h-3.5 text-blue-600" />
                  ) : (
                    <User className="w-3.5 h-3.5 text-emerald-600" />
                  )}
                  <span className="max-w-[140px] truncate">{user.name}</span>
                  <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                    {user.role}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/login"
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive('/login')
                      ? 'text-blue-700 bg-blue-50'
                      : 'text-slate-700 hover:text-blue-900 hover:bg-slate-50'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Login
                </Link>
                <Link
                  to="/register"
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive('/register')
                      ? 'text-blue-700 bg-blue-50'
                      : 'bg-blue-700 text-white hover:bg-blue-800'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-2 duration-150">
          <div className="px-2 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
            Navigation Menu
          </div>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold ${
                isActive(link.path)
                  ? 'text-blue-700 bg-blue-50 font-bold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {link.icon && <link.icon className="w-4 h-4 text-blue-600" />}
              {link.name}
            </Link>
          ))}
          <div className="border-t border-slate-100 pt-3 flex flex-col gap-2">
            {isAuthenticated && user ? (
              <>
                <div className="px-3 py-2 text-xs font-semibold text-slate-600">
                  Signed in as <strong className="text-slate-900">{user.name}</strong> ({user.role})
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50"
                >
                  <LogIn className="w-4 h-4" /> Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-blue-700 text-white hover:bg-blue-800"
                >
                  <UserPlus className="w-4 h-4" /> Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
