import { useState, useMemo } from 'react'
import { Search, Eye, MapPin, Image as ImageIcon, FilterX, ThumbsUp } from 'lucide-react'
import StatusBadge from './StatusBadge'
import EmptyState from './EmptyState'
import { useAuth } from '../context/AuthContext'
import {
  LEAKAGE_CATEGORIES,
  COMPLAINT_STATUSES,
  formatDate
} from '../utils/constants'

const getLocalDateKey = (isoString) => {
  if (!isoString) return ''
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return ''
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function AdminComplaintsSection({
  complaints = [],
  isLoading = false,
  errorMessage = '',
  onRetry,
  onSelectComplaint,
  onApproveComplaint,
  approvingId = null
}) {
  const { isAdmin } = useAuth()
  const [complaintIdSearch, setComplaintIdSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [dateFilter, setDateFilter] = useState('')

  const filteredComplaints = useMemo(() => {
    const q = complaintIdSearch.toLowerCase().trim()
    return complaints.filter((item) => {
      const matchesSearch =
        !q ||
        item.complaintId?.toLowerCase().includes(q) ||
        item.title?.toLowerCase().includes(q) ||
        item.user?.name?.toLowerCase().includes(q) ||
        item.address?.toLowerCase().includes(q)

      const matchesStatus = statusFilter === 'All' || item.status === statusFilter
      const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter
      const matchesDate = !dateFilter || getLocalDateKey(item.createdAt) === dateFilter

      return matchesSearch && matchesStatus && matchesCategory && matchesDate
    })
  }, [complaints, complaintIdSearch, statusFilter, categoryFilter, dateFilter])

  const hasActiveFilters =
    Boolean(complaintIdSearch) ||
    statusFilter !== 'All' ||
    categoryFilter !== 'All' ||
    Boolean(dateFilter)

  const clearFilters = () => {
    setComplaintIdSearch('')
    setStatusFilter('All')
    setCategoryFilter('All')
    setDateFilter('')
  }

  return (
    <div className="space-y-4">
      {/* Search & Filters */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/90 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search by Complaint ID */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={complaintIdSearch}
              onChange={(e) => setComplaintIdSearch(e.target.value)}
              placeholder="Search by Complaint ID (e.g. JAL-...)"
              className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
            />
          </div>

          {/* Filter by Status */}
          <select
            aria-label="Filter by Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Statuses</option>
            {COMPLAINT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          {/* Filter by Category */}
          <select
            aria-label="Filter by Category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Categories</option>
            {LEAKAGE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Filter by Submission Date */}
          <div className="flex items-center gap-2">
            <input
              type="date"
              aria-label="Filter by Submission Date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                title="Clear all filters"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer shrink-0"
              >
                <FilterX className="w-3.5 h-3.5" /> Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Complaints Table */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center flex flex-col items-center gap-3">
          <span className="animate-spin rounded-full h-8 w-8 border-2 border-blue-700 border-t-transparent"></span>
          <p className="text-sm font-medium text-slate-600">Loading complaints...</p>
        </div>
      ) : errorMessage ? (
        <div className="bg-rose-50 rounded-3xl p-8 border border-rose-200 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-800">{errorMessage}</p>
          {typeof onRetry === 'function' && (
            <button
              type="button"
              onClick={onRetry}
              className="px-4 py-2 rounded-xl bg-rose-700 text-white text-xs font-bold hover:bg-rose-800 transition cursor-pointer"
            >
              Retry
            </button>
          )}
        </div>
      ) : filteredComplaints.length === 0 ? (
        <EmptyState
          title="No complaints found"
          description={
            complaints.length === 0
              ? 'No water leakage complaints have been reported yet.'
              : 'Try adjusting your Complaint ID search, Status, Category, or Submission Date filters.'
          }
          actionLabel={hasActiveFilters ? 'Reset Filters' : undefined}
          onAction={hasActiveFilters ? clearFilters : undefined}
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Complaint ID</th>
                  <th className="py-3.5 px-4">Citizen Name</th>
                  <th className="py-3.5 px-4">Complaint Title &amp; Description</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Address</th>
                  <th className="py-3.5 px-4">Image</th>
                  <th className="py-3.5 px-4">Submission Date</th>
                  <th className="py-3.5 px-4">Current Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredComplaints.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/80 transition">
                    <td className="py-4 px-4 font-mono font-bold text-blue-900 whitespace-nowrap">
                      {item.complaintId}
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap font-medium text-slate-800">
                      {item.user?.name || 'Citizen'}
                    </td>

                    <td className="py-4 px-4 max-w-xs">
                      <p className="font-bold text-slate-900 line-clamp-1">{item.title}</p>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                        {item.description}
                      </p>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap text-slate-700 font-medium">
                      {item.category}
                    </td>

                    <td className="py-4 px-4">
                      <p className="font-semibold text-slate-800 flex items-center gap-1 whitespace-nowrap">
                        <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        {item.city}
                      </p>
                      <p className="text-[11px] text-slate-500 pl-4 max-w-[180px] line-clamp-2">
                        {item.address}
                      </p>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                        />
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                          <ImageIcon className="w-3.5 h-3.5" /> None
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap font-mono text-slate-500">
                      {formatDate(item.createdAt)}
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <StatusBadge status={item.status} size="sm" />
                    </td>

                    <td className="py-4 px-4 text-right whitespace-nowrap space-x-2">
                      {isAdmin && typeof onApproveComplaint === 'function' && item.status === 'Pending' && (
                        <button
                          type="button"
                          disabled={approvingId === item._id}
                          onClick={() => onApproveComplaint(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs transition disabled:opacity-50 cursor-pointer"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          {approvingId === item._id ? 'Approving...' : 'Approve'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onSelectComplaint(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Full View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
