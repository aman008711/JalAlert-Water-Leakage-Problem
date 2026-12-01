import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Building2,
  KeyRound,
  User,
  Mail,
  Phone,
  Lock,
  ShieldCheck,
  ShieldAlert,
  ArrowRight
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNotification } from '../context/NotificationContext'
import { municipalAdminAPI } from '../services/api'
import { getApiErrorMessage } from '../utils/constants'

export default function MunicipalAdminSetup() {
  const navigate = useNavigate()
  const { setupMunicipalAdmin } = useAuth()
  const { notifySuccess, notifyError } = useNotification()

  const [checkingStatus, setCheckingStatus] = useState(true)
  const [setupAvailable, setSetupAvailable] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const [formData, setFormData] = useState({
    setupSecret: '',
    name: '',
    email: '',
    phone: '',
    department: 'Municipal Water Directorate',
    password: '',
    confirmPassword: ''
  })

  useEffect(() => {
    let active = true
    const checkSetup = async () => {
      try {
        const { data } = await municipalAdminAPI.getSetupStatus()
        if (active) {
          setSetupAvailable(Boolean(data?.setupAvailable))
        }
      } catch {
        if (active) {
          setSetupAvailable(false)
        }
      } finally {
        if (active) {
          setCheckingStatus(false)
        }
      }
    }
    checkSetup()
    return () => {
      active = false
    }
  }, [])

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match.')
      return
    }

    if (formData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.')
      return
    }

    setIsSubmitting(true)
    try {
      const data = await setupMunicipalAdmin({
        setupSecret: formData.setupSecret,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        department: formData.department.trim() || 'Municipal Water Directorate',
        password: formData.password
      })

      notifySuccess(data?.message || 'Initial Municipal Administrator account created!')
      navigate('/municipal-admin/dashboard', { replace: true })
    } catch (error) {
      const message = getApiErrorMessage(error, 'Failed to initialize Municipal Administrator account.')
      setErrorMessage(message)
      notifyError(message)
      if (error?.response?.status === 403 && message.toLowerCase().includes('disabled')) {
        setSetupAvailable(false)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg bg-white rounded-3xl p-8 border border-slate-200/90 shadow-xl shadow-blue-900/5 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-900 to-blue-700 mx-auto flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Building2 className="w-6 h-6" />
          </div>
          <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800">
            Initial Bootstrap Provisioning
          </span>
          <h2 className="text-2xl font-black text-slate-900">
            Municipal Administrator Setup
          </h2>
          <p className="text-xs text-slate-500">
            One-time secure initialization protected by the server setup secret.
          </p>
        </div>

        {checkingStatus ? (
          <div className="py-10 flex flex-col items-center gap-3 text-slate-600 text-xs font-semibold">
            <span className="animate-spin rounded-full h-7 w-7 border-2 border-indigo-700 border-t-transparent"></span>
            <span>Checking setup availability...</span>
          </div>
        ) : !setupAvailable ? (
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-4">
            <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 mx-auto flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900">
                Initial Setup Already Completed
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                A Municipal Administrator account is already provisioned. Public setup is permanently disabled for security.
              </p>
            </div>
            <Link
              to="/municipal-admin/login"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-800 hover:bg-indigo-900 text-white text-xs font-bold transition"
            >
              Go to Municipal Admin Login <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {errorMessage}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Backend Setup Secret
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  name="setupSecret"
                  value={formData.setupSecret}
                  onChange={handleChange}
                  required
                  placeholder="Enter server MUNICIPAL_SETUP_SECRET"
                  className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                  placeholder="e.g. Municipal Commissioner"
                  className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Official Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="director@jalalert.gov.in"
                    className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    placeholder="+91 9876543210"
                    className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Department / Authority
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="Municipal Water Directorate"
                  className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                    placeholder="Min 6 chars"
                    className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    minLength={6}
                    placeholder="Re-enter password"
                    className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-800 hover:bg-indigo-900 text-white font-bold text-sm shadow-md shadow-indigo-900/20 transition disabled:opacity-60 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              {isSubmitting ? 'Initializing Account...' : 'Complete Initial Setup'}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-slate-100 text-center">
          <Link
            to="/municipal-admin/login"
            className="text-xs font-bold text-indigo-700 hover:underline inline-flex items-center gap-1"
          >
            Already initialized? Sign in here <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  )
}
