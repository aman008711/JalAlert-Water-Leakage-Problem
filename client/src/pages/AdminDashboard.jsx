import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  Shield,
  FileText,
  Clock,
  CheckCircle,
  Settings,
  Activity,
  ThumbsUp,
  XCircle,
  RefreshCw
} from 'lucide-react'
import StatCard from '../components/StatCard'
import ComplaintDetailModal from '../components/ComplaintDetailModal'
import AdminComplaintsSection from '../components/AdminComplaintsSection'
import { useAuth } from '../context/AuthContext'
import { useNotification } from '../context/NotificationContext'
import { adminAPI } from '../services/api'
import { getApiErrorMessage } from '../utils/constants'

export default function AdminDashboard() {
  const { user } = useAuth()
  const { notifySuccess, notifyError } = useNotification()

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    assigned: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0
  })
  const [complaints, setComplaints] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedComplaint, setSelectedComplaint] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [approvingId, setApprovingId] = useState(null)

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')
    try {
      const [dashboardRes, complaintsRes] = await Promise.all([
        adminAPI.getDashboardStats(),
        adminAPI.getAllComplaints()
      ])
      if (dashboardRes.data?.stats) {
        setStats(dashboardRes.data.stats)
      }
      setComplaints(complaintsRes.data?.complaints || [])
    } catch (error) {
      const message = getApiErrorMessage(error, 'Failed to load admin dashboard.')
      setErrorMessage(message)
      notifyError(message)
    } finally {
      setIsLoading(false)
    }
  }, [notifyError])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  const handleOpenDetail = (complaint) => {
    setSelectedComplaint(complaint)
    setIsModalOpen(true)
  }

  const handleComplaintUpdated = (updated) => {
    setSelectedComplaint(updated)
    fetchDashboardData()
  }

  const handleApproveComplaint = async (complaint) => {
    setApprovingId(complaint._id)
    try {
      const { data } = await adminAPI.updateStatus(complaint._id, {
        status: 'Approved',
        remarks: 'Complaint approved by Admin'
      })
      notifySuccess(data?.message || `Approved ${complaint.complaintId}`)
      if (data?.complaint && selectedComplaint?._id === complaint._id) {
        setSelectedComplaint(data.complaint)
      }
      await fetchDashboardData()
    } catch (error) {
      notifyError(getApiErrorMessage(error, 'Failed to approve complaint.'))
    } finally {
      setApprovingId(null)
    }
  }

  const resolutionPercentage =
    stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-blue-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-blue-500/10 blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-sky-300 text-xs font-semibold">
              <Shield className="w-3.5 h-3.5" />
              <span>Complaint Operations Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Admin Complaint Management Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Signed in as <strong className="text-white">{user?.name || 'Administrator'}</strong>
              {user?.employeeId ? ` (${user.employeeId})` : ` (${user?.email})`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={fetchDashboardData}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs transition cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              to="/admin/complaints"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-sky-400 hover:bg-sky-300 text-blue-950 font-bold text-xs sm:text-sm shadow-md transition"
            >
              <Settings className="w-4 h-4 text-blue-950" />
              Dedicated Complaints View
            </Link>
          </div>
        </div>
      </div>

      {/* Section 1: Overview KPI Cards */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">Overview</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          <StatCard
            title="Total Complaints"
            value={isLoading ? '...' : stats.total}
            icon={FileText}
            color="blue"
            changeText="All reports"
          />
          <StatCard
            title="Pending Complaints"
            value={isLoading ? '...' : stats.pending}
            icon={Clock}
            color="amber"
            changeText="Awaiting triage"
          />
          <StatCard
            title="Approved Complaints"
            value={isLoading ? '...' : stats.approved}
            icon={ThumbsUp}
            color="sky"
            changeText="Ready for repair"
          />
          <StatCard
            title="In Progress Complaints"
            value={isLoading ? '...' : stats.inProgress}
            icon={Activity}
            color="indigo"
            changeText="Active repairs"
          />
          <StatCard
            title="Resolved Complaints"
            value={isLoading ? '...' : stats.resolved}
            icon={CheckCircle}
            color="emerald"
            changeText={`${resolutionPercentage}% resolved`}
          />
          <StatCard
            title="Rejected Complaints"
            value={isLoading ? '...' : stats.rejected}
            icon={XCircle}
            color="rose"
            changeText="Closed / invalid"
          />
        </div>
      </section>

      {/* Section 2: All Complaints with Search & Filters */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">All Complaints</h2>
            <p className="text-xs text-slate-500">
              Search by Complaint ID and filter by Status, Category, or Submission Date.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-blue-800 bg-blue-50 px-3 py-1 rounded-xl">
            {complaints.length} Total
          </span>
        </div>

        <AdminComplaintsSection
          complaints={complaints}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onRetry={fetchDashboardData}
          onSelectComplaint={handleOpenDetail}
          onApproveComplaint={handleApproveComplaint}
          approvingId={approvingId}
        />
      </section>

      <ComplaintDetailModal
        complaint={selectedComplaint}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUpdated={handleComplaintUpdated}
      />
    </div>
  )
}
