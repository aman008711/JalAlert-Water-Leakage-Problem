import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2,
  LayoutDashboard,
  UserPlus,
  Users,
  FileText,
  LogOut,
  Clock,
  CheckCircle,
  Wrench,
  Activity,
  RefreshCw,
  Search,
  Eye,
  Trash2,
  Mail,
  Phone,
  Lock,
  User,
  Shield,
  MapPin
} from 'lucide-react'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import EmptyState from '../components/EmptyState'
import ComplaintDetailModal from '../components/ComplaintDetailModal'
import { useAuth } from '../context/AuthContext'
import { useNotification } from '../context/NotificationContext'
import { municipalAdminAPI } from '../services/api'
import {
  COMPLAINT_STATUSES,
  formatDate,
  getApiErrorMessage
} from '../utils/constants'

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'create-admin', label: 'Create Admin', icon: UserPlus },
  { id: 'manage-admins', label: 'Manage Admins', icon: Users },
  { id: 'all-complaints', label: 'All Complaints', icon: FileText }
]

export default function MunicipalAdminDashboard() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { notifySuccess, notifyError } = useNotification()

  const [activeTab, setActiveTab] = useState('overview')
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    assigned: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
    totalAdmins: 0
  })
  const [recentComplaints, setRecentComplaints] = useState([])
  const [admins, setAdmins] = useState([])
  const [complaints, setComplaints] = useState([])

  const [isCreatingAdmin, setIsCreatingAdmin] = useState(false)
  const [deletingAdminId, setDeletingAdminId] = useState(null)
  const [adminSearch, setAdminSearch] = useState('')

  const [complaintSearch, setComplaintSearch] = useState('')
  const [complaintStatusFilter, setComplaintStatusFilter] = useState('All')
  const [selectedComplaint, setSelectedComplaint] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [newAdminForm, setNewAdminForm] = useState({
    name: '',
    email: '',
    phone: '',
    employeeId: '',
    department: 'Municipal Administration',
    password: ''
  })

  const fetchAllData = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')
    try {
      const [dashboardRes, adminsRes, complaintsRes] = await Promise.all([
        municipalAdminAPI.getDashboardStats(),
        municipalAdminAPI.getAllAdmins(),
        municipalAdminAPI.getAllComplaints()
      ])

      if (dashboardRes.data?.stats) {
        setStats(dashboardRes.data.stats)
      }
      setRecentComplaints(dashboardRes.data?.recentComplaints || [])
      setAdmins(adminsRes.data?.admins || [])
      setComplaints(complaintsRes.data?.complaints || [])
    } catch (error) {
      const message = getApiErrorMessage(error, 'Failed to load Municipal Administrator workspace.')
      setErrorMessage(message)
      notifyError(message)
    } finally {
      setIsLoading(false)
    }
  }, [notifyError])

  useEffect(() => {
    fetchAllData()
  }, [fetchAllData])

  const handleLogout = () => {
    logout()
    notifySuccess('Signed out of Municipal Administrator portal.')
    navigate('/municipal-admin/login')
  }

  const handleAdminFormChange = (e) => {
    setNewAdminForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleCreateAdmin = async (e) => {
    e.preventDefault()
    setIsCreatingAdmin(true)
    try {
      const { data } = await municipalAdminAPI.createAdmin({
        name: newAdminForm.name.trim(),
        email: newAdminForm.email.trim(),
        phone: newAdminForm.phone.trim(),
        ...(newAdminForm.employeeId.trim()
          ? { employeeId: newAdminForm.employeeId.trim().toUpperCase() }
          : {}),
        department: newAdminForm.department.trim() || 'Municipal Administration',
        password: newAdminForm.password
      })

      notifySuccess(data?.message || 'Administrator account created successfully!')
      setNewAdminForm({
        name: '',
        email: '',
        phone: '',
        employeeId: '',
        department: 'Municipal Administration',
        password: ''
      })
      await fetchAllData()
      setActiveTab('manage-admins')
    } catch (error) {
      notifyError(getApiErrorMessage(error, 'Failed to create administrator account.'))
    } finally {
      setIsCreatingAdmin(false)
    }
  }

  const handleDeleteAdmin = async (member) => {
    setDeletingAdminId(member._id)
    try {
      const { data } = await municipalAdminAPI.deleteAdmin(member._id)
      notifySuccess(data?.message || `Removed administrator ${member.name}`)
      setAdmins((prev) => prev.filter((item) => item._id !== member._id))
      setStats((prev) => ({
        ...prev,
        totalAdmins: Math.max(0, (prev.totalAdmins || 1) - 1)
      }))
    } catch (error) {
      notifyError(getApiErrorMessage(error, 'Failed to remove administrator account.'))
    } finally {
      setDeletingAdminId(null)
    }
  }

  const handleToggleAdminStatus = async (member) => {
    try {
      const nextActive = member.isActive === false
      const { data } = await municipalAdminAPI.toggleAdminStatus(member._id, nextActive)
      notifySuccess(data?.message || 'Administrator status updated')
      if (data?.admin) {
        setAdmins((prev) =>
          prev.map((item) => (item._id === member._id ? data.admin : item))
        )
      }
    } catch (error) {
      notifyError(getApiErrorMessage(error, 'Failed to update administrator status.'))
    }
  }

  const handleOpenComplaintDetail = async (item) => {
    setSelectedComplaint(item)
    setIsModalOpen(true)
    try {
      const { data } = await municipalAdminAPI.getComplaintById(item._id)
      if (data?.complaint) {
        setSelectedComplaint(data.complaint)
      }
    } catch {
      // Keep row data if background detail refresh fails
    }
  }

  const filteredAdmins = useMemo(() => {
    const query = adminSearch.trim().toLowerCase()
    if (!query) return admins
    return admins.filter(
      (a) =>
        a.name?.toLowerCase().includes(query) ||
        a.email?.toLowerCase().includes(query) ||
        a.department?.toLowerCase().includes(query)
    )
  }, [admins, adminSearch])

  const filteredComplaints = useMemo(() => {
    return complaints.filter((item) => {
      const matchesStatus =
        complaintStatusFilter === 'All' || item.status === complaintStatusFilter
      const query = complaintSearch.trim().toLowerCase()
      const matchesQuery =
        !query ||
        item.complaintId?.toLowerCase().includes(query) ||
        item.title?.toLowerCase().includes(query) ||
        item.city?.toLowerCase().includes(query) ||
        item.address?.toLowerCase().includes(query)
      return matchesStatus && matchesQuery
    })
  }, [complaints, complaintSearch, complaintStatusFilter])

  const activeWorkCount = stats.approved + stats.assigned + stats.inProgress
  const resolutionPercentage =
    stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Municipal Administrator Header */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-blue-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-semibold">
              <Building2 className="w-3.5 h-3.5" />
              <span>Municipal Water Directorate Control</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Municipal Administrator Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Signed in as <strong className="text-white">{user?.name}</strong> ({user?.email})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={fetchAllData}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Required Navigation Tabs */}
        <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center gap-2">
          {TABS.map((tab) => {
            const TabIcon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-sky-400 text-slate-950 shadow-sm'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {errorMessage && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between gap-4">
          <p className="text-xs font-semibold text-rose-800">{errorMessage}</p>
          <button
            type="button"
            onClick={fetchAllData}
            className="px-3 py-1.5 rounded-xl bg-rose-700 text-white text-xs font-bold cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
            <StatCard
              title="Total Complaints"
              value={isLoading ? '...' : stats.total}
              icon={FileText}
              color="blue"
              changeText="City-wide reports"
            />
            <StatCard
              title="Pending Triage"
              value={isLoading ? '...' : stats.pending}
              icon={Clock}
              color="amber"
              changeText="Awaiting review"
            />
            <StatCard
              title="Assigned"
              value={isLoading ? '...' : stats.assigned}
              icon={Wrench}
              color="sky"
              changeText="Crew dispatched"
            />
            <StatCard
              title="In Progress"
              value={isLoading ? '...' : stats.inProgress}
              icon={Activity}
              color="indigo"
              changeText="Active repairs"
            />
            <StatCard
              title="Resolved"
              value={isLoading ? '...' : stats.resolved}
              icon={CheckCircle}
              color="emerald"
              changeText={`${resolutionPercentage}% completion`}
            />
            <StatCard
              title="Admins"
              value={isLoading ? '...' : stats.totalAdmins}
              icon={Users}
              color="indigo"
              changeText="Managed accounts"
            />
          </div>

          {/* Summary Bar + Recent Complaints */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-slate-900">Directorate Summary</h2>
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50">
                  <span className="text-slate-600 font-medium">Active Repairs Pipeline</span>
                  <span className="font-bold text-slate-900">{activeWorkCount}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50">
                  <span className="text-slate-600 font-medium">Rejected Submissions</span>
                  <span className="font-bold text-rose-700">{stats.rejected}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-2xl bg-indigo-50">
                  <span className="text-indigo-800 font-medium">Provisioned Admins</span>
                  <span className="font-bold text-indigo-950">{stats.totalAdmins}</span>
                </div>
              </div>
              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('create-admin')}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-800 hover:bg-indigo-900 text-white text-xs font-bold transition cursor-pointer"
                >
                  Create New Admin Account
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('all-complaints')}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition cursor-pointer"
                >
                  Inspect All Complaints
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">Recent Water Leakage Reports</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('all-complaints')}
                  className="text-xs font-bold text-indigo-700 hover:underline cursor-pointer"
                >
                  View All
                </button>
              </div>
              {recentComplaints.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    title="No complaints yet"
                    description="Citizen water leakage reports will appear here automatically."
                    icon={FileText}
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4">ID</th>
                        <th className="py-3 px-4">Title</th>
                        <th className="py-3 px-4">City</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {recentComplaints.map((item) => (
                        <tr key={item._id} className="hover:bg-slate-50/80">
                          <td className="py-3 px-4 font-mono font-bold text-indigo-900 whitespace-nowrap">
                            {item.complaintId}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-900">{item.title}</td>
                          <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{item.city}</td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <StatusBadge status={item.status} size="sm" />
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleOpenComplaintDetail(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold cursor-pointer"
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
          </div>
        </div>
      )}

      {/* TAB 2: CREATE ADMIN */}
      {activeTab === 'create-admin' && (
        <div className="max-w-xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-800 flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Create Administrator Account</h2>
              <p className="text-xs text-slate-500">
                Provision an operational admin account with access to complaint triage &amp; repair dispatch.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateAdmin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  name="name"
                  value={newAdminForm.name}
                  onChange={handleAdminFormChange}
                  required
                  minLength={2}
                  placeholder="e.g. Officer A. K. Verma"
                  className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    name="email"
                    value={newAdminForm.email}
                    onChange={handleAdminFormChange}
                    required
                    placeholder="officer@jalalert.gov.in"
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
                    value={newAdminForm.phone}
                    onChange={handleAdminFormChange}
                    required
                    placeholder="+91 9876543210"
                    className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Employee ID (Auto-generated if blank)
                </label>
                <div className="relative">
                  <Shield className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    name="employeeId"
                    value={newAdminForm.employeeId}
                    onChange={handleAdminFormChange}
                    placeholder="Auto-generated (e.g. EMP-2026-0001)"
                    className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Department
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    name="department"
                    value={newAdminForm.department}
                    onChange={handleAdminFormChange}
                    placeholder="Municipal Administration"
                    className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Initial Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  name="password"
                  value={newAdminForm.password}
                  onChange={handleAdminFormChange}
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  className="w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isCreatingAdmin}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-800 hover:bg-indigo-900 text-white font-bold text-sm shadow-md transition disabled:opacity-60 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              {isCreatingAdmin ? 'Creating Administrator...' : 'Create Administrator Account'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: MANAGE ADMINS */}
      {activeTab === 'manage-admins' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Manage Administrators ({filteredAdmins.length})
              </h2>
              <p className="text-xs text-slate-500">
                Inspect or revoke operational administrator accounts.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="Search admins..."
                className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {filteredAdmins.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No administrators found"
                description="Create an administrator account in the Create Admin tab."
                icon={Users}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Name &amp; Employee ID</th>
                    <th className="py-3.5 px-4">Contact</th>
                    <th className="py-3.5 px-4">Department</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Created</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredAdmins.map((member) => (
                    <tr key={member._id} className="hover:bg-slate-50/80">
                      <td className="py-4 px-4 whitespace-nowrap">
                        <p className="font-bold text-slate-900">{member.name}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-900 text-white">
                            <Shield className="w-2.5 h-2.5" />
                            {member.role}
                          </span>
                          {member.employeeId && (
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800">
                              {member.employeeId}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <p className="text-slate-700">{member.email}</p>
                        <p className="text-[11px] text-slate-400">{member.phone}</p>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap text-slate-700 font-medium">
                        {member.department}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            member.isActive !== false
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {member.isActive !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap font-mono text-slate-500">
                        {formatDate(member.createdAt)}
                      </td>
                      <td className="py-4 px-4 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => handleToggleAdminStatus(member)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold text-xs transition cursor-pointer"
                        >
                          {member.isActive !== false ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          disabled={deletingAdminId === member._id}
                          onClick={() => handleDeleteAdmin(member)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-xs transition disabled:opacity-40 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ALL COMPLAINTS */}
      {activeTab === 'all-complaints' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={complaintSearch}
                onChange={(e) => setComplaintSearch(e.target.value)}
                placeholder="Search by complaint ID, title, city, or address..."
                className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...COMPLAINT_STATUSES].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setComplaintStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    complaintStatusFilter === st
                      ? 'bg-indigo-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
            {filteredComplaints.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No matching complaints"
                  description="Adjust your search query or status filter."
                  icon={FileText}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-4">Complaint ID</th>
                      <th className="py-3.5 px-4">Title &amp; Category</th>
                      <th className="py-3.5 px-4">Location</th>
                      <th className="py-3.5 px-4">Citizen</th>
                      <th className="py-3.5 px-4">Worker</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Inspect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredComplaints.map((item) => (
                      <tr key={item._id} className="hover:bg-slate-50/80">
                        <td className="py-4 px-4 font-mono font-bold text-indigo-900 whitespace-nowrap">
                          {item.complaintId}
                        </td>
                        <td className="py-4 px-4">
                          <p className="font-bold text-slate-900">{item.title}</p>
                          <p className="text-[11px] text-slate-500">{item.category}</p>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <p className="font-semibold text-slate-800 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                            {item.city}
                          </p>
                          <p className="text-[11px] text-slate-400 pl-4 truncate max-w-[160px]">
                            {item.address}
                          </p>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <p className="font-medium text-slate-800">{item.user?.name || 'Citizen'}</p>
                          <p className="text-[11px] text-slate-400">{item.user?.phone || ''}</p>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap text-slate-700">
                          {item.assignedWorker || 'Unassigned'}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <StatusBadge status={item.status} size="sm" />
                        </td>
                        <td className="py-4 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleOpenComplaintDetail(item)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold text-xs cursor-pointer"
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
        </div>
      )}

      <ComplaintDetailModal
        complaint={selectedComplaint}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  )
}
