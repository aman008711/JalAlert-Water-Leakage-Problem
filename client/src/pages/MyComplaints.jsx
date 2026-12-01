import { useState, useEffect, useMemo, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FileText,
  Search,
  Eye,
  MapPin,
  Calendar,
  PlusCircle,
  RefreshCw
} from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import ComplaintDetailModal from '../components/ComplaintDetailModal'
import EmptyState from '../components/EmptyState'
import { complaintAPI } from '../services/api'
import { useNotification } from '../context/NotificationContext'
import { COMPLAINT_STATUSES, formatDate, getApiErrorMessage } from '../utils/constants'

export default function MyComplaints() {
  const navigate = useNavigate()
  const { notifyError } = useNotification()

  const [complaints, setComplaints] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [selectedComplaint, setSelectedComplaint] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const filterTabs = ['All', ...COMPLAINT_STATUSES]

  const fetchComplaints = useCallback(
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
    fetchComplaints()

    const syncSilently = () => {
      if (document.visibilityState === 'visible') {
        fetchComplaints(true)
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
  }, [fetchComplaints])

  const filteredComplaints = useMemo(() => {
    const q = searchTerm.toLowerCase().trim()
    return complaints.filter((item) => {
      const matchesSearch =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.complaintId?.toLowerCase().includes(q) ||
        item.city?.toLowerCase().includes(q) ||
        item.address?.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q)

      const matchesStatus = activeFilter === 'All' || item.status === activeFilter

      return matchesSearch && matchesStatus
    })
  }, [complaints, searchTerm, activeFilter])

  const handleOpenDetail = async (complaint) => {
    setSelectedComplaint(complaint)
    setIsModalOpen(true)
    try {
      const { data } = await complaintAPI.getById(complaint._id)
      if (data?.complaint) {
        setSelectedComplaint(data.complaint)
      }
    } catch (error) {
      notifyError(getApiErrorMessage(error, 'Failed to refresh complaint details.'))
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-100 text-blue-700">
              <FileText className="w-5 h-5" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              My Complaints History
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track real-time progress and worker assignments for all your reported water leaks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchComplaints}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <Link
            to="/report"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs sm:text-sm shadow-md transition"
          >
            <PlusCircle className="w-4 h-4" /> Report New Leakage
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Complaint ID, title, address, or city..."
              className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
            />
          </div>

          {/* Status Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-2xl">
            {filterTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  activeFilter === tab
                    ? 'bg-white text-blue-700 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading / Error / Empty / Data */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center flex flex-col items-center gap-3">
          <span className="animate-spin rounded-full h-8 w-8 border-2 border-blue-700 border-t-transparent"></span>
          <p className="text-sm font-medium text-slate-600">Loading your complaints...</p>
        </div>
      ) : errorMessage ? (
        <div className="bg-rose-50 rounded-3xl p-8 border border-rose-200 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-800">{errorMessage}</p>
          <button
            type="button"
            onClick={fetchComplaints}
            className="px-4 py-2 rounded-xl bg-rose-700 text-white text-xs font-bold hover:bg-rose-800 transition"
          >
            Retry
          </button>
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No complaints submitted yet"
          description="You haven't filed any water leakage reports yet. Submit a report to get started."
          actionLabel="Report Leakage"
          onAction={() => navigate('/report')}
        />
      ) : filteredComplaints.length === 0 ? (
        <EmptyState
          title="No complaints match your query"
          description={
            searchTerm
              ? `No reports found matching "${searchTerm}". Try adjusting your keywords or clearing the filter.`
              : 'No complaints under this status category.'
          }
          actionLabel="Clear Filters"
          onAction={() => {
            setSearchTerm('')
            setActiveFilter('All')
          }}
        />
      ) : (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden md:block bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6">Complaint ID</th>
                  <th className="py-3.5 px-6">Title & Category</th>
                  <th className="py-3.5 px-6">Location</th>
                  <th className="py-3.5 px-6">Submitted Date</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredComplaints.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/80 transition group">
                    <td className="py-4 px-6 font-mono font-bold text-blue-900 whitespace-nowrap">
                      {item.complaintId}
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-bold text-slate-900 line-clamp-1">{item.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.category}</p>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <p className="text-slate-800 font-medium flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" /> {item.city}
                      </p>
                      <p className="text-[11px] text-slate-400 pl-4 truncate max-w-[200px]">
                        {item.address}
                      </p>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap font-mono text-slate-500">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <StatusBadge status={item.status} size="sm" />
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <button
                        onClick={() => handleOpenDetail(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs transition"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {filteredComplaints.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded-md">
                    {item.complaintId}
                  </span>
                  <StatusBadge status={item.status} size="sm" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
                  <p className="text-xs text-slate-500">{item.category}</p>
                </div>
                <div className="text-xs text-slate-600 space-y-1 pt-1 border-t border-slate-100">
                  <p className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    {item.address}, {item.city}
                  </p>
                  <p className="flex items-center gap-1 text-slate-400 font-mono">
                    <Calendar className="w-3.5 h-3.5" /> {formatDate(item.createdAt)}
                  </p>
                </div>
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => handleOpenDetail(item)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Full Details
                  </button>
                </div>
              </div>
            ))}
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
