import { useState, useEffect, useMemo, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  PlusCircle,
  Eye,
  MapPin,
  ArrowRight,
  Droplets,
  RefreshCw
} from 'lucide-react'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import ComplaintDetailModal from '../components/ComplaintDetailModal'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'
import { useNotification } from '../context/NotificationContext'
import { complaintAPI } from '../services/api'
import { formatDate, getApiErrorMessage } from '../utils/constants'

export default function CitizenDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { notifyError } = useNotification()

  const [complaints, setComplaints] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedComplaint, setSelectedComplaint] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const fetchMyComplaints = useCallback(
    async (silent = false) => {
      const isSilent = silent === true
      if (!isSilent) {
        setIsLoading(true)
      }
      setErrorMessage('')
      try {
        const { data } = await complaintAPI.getMyComplaints()
        const latest = data?.complaints || []
        setComplaints(latest)
        setSelectedComplaint((prev) =>
          prev ? latest.find((c) => c._id === prev._id) || prev : null
        )
      } catch (error) {
        if (!isSilent) {
          const message = getApiErrorMessage(error, 'Failed to load your complaints.')
          setErrorMessage(message)
          notifyError(message)
        }
      } finally {
        if (!isSilent) {
          setIsLoading(false)
        }
      }
    },
    [notifyError]
  )

  useEffect(() => {
    fetchMyComplaints()

    const syncSilently = () => {
      if (document.visibilityState === 'visible') {
        fetchMyComplaints(true)
      }
    }

    window.addEventListener('focus', syncSilently)
    document.addEventListener('visibilitychange', syncSilently)
    const pollInterval = setInterval(syncSilently, 15000)

    return () => {
      window.removeEventListener('focus', syncSilently)
      document.removeEventListener('visibilitychange', syncSilently)
      clearInterval(pollInterval)
    }
  }, [fetchMyComplaints])

  const stats = useMemo(() => {
    const total = complaints.length
    const pending = complaints.filter((c) => c.status === 'Pending').length
    const inProgress = complaints.filter((c) =>
      ['Approved', 'Assigned', 'In Progress'].includes(c.status)
    ).length
    const resolved = complaints.filter((c) => c.status === 'Resolved').length
    return { total, pending, inProgress, resolved }
  }, [complaints])

  const recentComplaints = complaints.slice(0, 5)

  const handleOpenDetail = async (item) => {
    setSelectedComplaint(item)
    setIsModalOpen(true)
    try {
      const { data } = await complaintAPI.getById(item._id)
      if (data?.complaint) {
        setSelectedComplaint(data.complaint)
      }
    } catch (error) {
      notifyError(getApiErrorMessage(error, 'Failed to refresh complaint details.'))
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-sky-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-64 h-64 rounded-full bg-sky-400/10 blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-sky-200 text-xs font-semibold backdrop-blur-xs">
              <Droplets className="w-3.5 h-3.5 text-sky-300" />
              <span>Citizen Service Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Welcome, {user?.name || 'Citizen'}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100 max-w-xl">
              Track your water leakage reports, view municipal updates, or file a new alert to protect community water resources.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/report"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-sky-400 hover:bg-sky-300 text-blue-950 font-bold text-xs sm:text-sm shadow-md hover:scale-[1.02] transition-all"
            >
              <PlusCircle className="w-4 h-4 text-blue-900" />
              Report New Leakage
            </Link>
            <Link
              to="/my-complaints"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs sm:text-sm backdrop-blur-xs transition"
            >
              View All Complaints
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Complaints"
          value={isLoading ? '...' : stats.total}
          icon={FileText}
          color="blue"
          changeText="All your logged submissions"
        />
        <StatCard
          title="Pending Complaints"
          value={isLoading ? '...' : stats.pending}
          icon={Clock}
          color="amber"
          changeText="Awaiting initial review"
        />
        <StatCard
          title="In-Progress"
          value={isLoading ? '...' : stats.inProgress}
          icon={AlertCircle}
          color="sky"
          changeText="Approved, assigned, or active"
        />
        <StatCard
          title="Resolved Complaints"
          value={isLoading ? '...' : stats.resolved}
          icon={CheckCircle}
          color="emerald"
          changeText="Fixed & verified"
        />
      </div>

      {/* Recent Complaints Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Complaints</h2>
            <p className="text-xs text-slate-500">Your latest water leakage submissions</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchMyComplaints}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <Link
              to="/my-complaints"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-900 transition"
            >
              Explore all {complaints.length} complaints <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-500 text-sm">
            <span className="animate-spin rounded-full h-7 w-7 border-2 border-blue-700 border-t-transparent"></span>
            <span>Loading your complaints...</span>
          </div>
        ) : errorMessage ? (
          <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-3">
            <p className="text-sm font-semibold text-rose-800">{errorMessage}</p>
            <button
              type="button"
              onClick={fetchMyComplaints}
              className="px-4 py-2 rounded-xl bg-rose-700 text-white text-xs font-bold hover:bg-rose-800 transition"
            >
              Try Again
            </button>
          </div>
        ) : recentComplaints.length === 0 ? (
          <EmptyState
            title="No complaints filed yet"
            description="You haven't reported any water leakage incidents yet. Help save water by submitting your first report."
            actionLabel="Report Leakage"
            onAction={() => navigate('/report')}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3 px-4">Complaint ID</th>
                  <th className="py-3 px-4">Issue Title & Category</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Submitted</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {recentComplaints.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/80 transition group">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-900 whitespace-nowrap">
                      {item.complaintId}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-800 line-clamp-1">{item.title}</p>
                      <p className="text-[11px] text-slate-500">{item.category}</p>
                      {item.status === 'Rejected' && item.rejectionReason && (
                        <p className="text-[11px] text-rose-700 font-medium line-clamp-1 mt-0.5">
                          Reason: {item.rejectionReason}
                        </p>
                      )}
                      {item.status !== 'Rejected' && item.progressNote && (
                        <p className="text-[11px] text-indigo-700 font-medium line-clamp-1 mt-0.5">
                          Update: {item.progressNote}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="flex items-center gap-1 text-slate-600">
                        <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        {item.city}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-slate-500 font-mono">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={item.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleOpenDetail(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs transition"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Emergency Advisory Banner */}
      <div className="bg-sky-50 border border-sky-200 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-500 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Droplets className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-blue-950 text-sm">Need Urgent Assistance for Main Trunk Burst?</h4>
            <p className="text-xs text-slate-600 mt-0.5">
              If an underground high-pressure pipeline rupture threatens road safety, call the 24x7 Emergency Line: <strong>1800-11-JALALERT</strong>.
            </p>
          </div>
        </div>
        <Link
          to="/report"
          className="whitespace-nowrap px-4 py-2 bg-blue-800 hover:bg-blue-900 text-white font-bold text-xs rounded-xl shadow-xs transition"
        >
          Quick Report
        </Link>
      </div>

      <ComplaintDetailModal
        complaint={selectedComplaint}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  )
}
