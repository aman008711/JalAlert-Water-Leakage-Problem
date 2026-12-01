import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Settings, RefreshCw, ArrowLeft } from 'lucide-react'
import ComplaintDetailModal from '../components/ComplaintDetailModal'
import AdminComplaintsSection from '../components/AdminComplaintsSection'
import { useNotification } from '../context/NotificationContext'
import { adminAPI } from '../services/api'
import { getApiErrorMessage } from '../utils/constants'

export default function AdminComplaintManagement() {
  const { notifySuccess, notifyError } = useNotification()

  const [complaints, setComplaints] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedComplaint, setSelectedComplaint] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [approvingId, setApprovingId] = useState(null)

  const fetchAllComplaints = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage('')
    try {
      const { data } = await adminAPI.getAllComplaints()
      setComplaints(data?.complaints || [])
    } catch (error) {
      const message = getApiErrorMessage(error, 'Failed to fetch complaints.')
      setErrorMessage(message)
      notifyError(message)
    } finally {
      setIsLoading(false)
    }
  }, [notifyError])

  useEffect(() => {
    fetchAllComplaints()
  }, [fetchAllComplaints])

  const handleOpenDetail = (complaint) => {
    setSelectedComplaint(complaint)
    setIsModalOpen(true)
  }

  const handleComplaintUpdated = (updated) => {
    setSelectedComplaint(updated)
    setComplaints((prev) =>
      prev.map((item) => (item._id === updated._id ? updated : item))
    )
  }

  const handleApproveComplaint = async (complaint) => {
    setApprovingId(complaint._id)
    try {
      const { data } = await adminAPI.updateStatus(complaint._id, {
        status: 'Approved',
        remarks: 'Complaint approved by Admin'
      })
      if (data?.complaint) {
        handleComplaintUpdated(data.complaint)
      }
      notifySuccess(data?.message || `Approved ${complaint.complaintId}`)
    } catch (error) {
      notifyError(getApiErrorMessage(error, 'Failed to approve complaint.'))
    } finally {
      setApprovingId(null)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-900 text-white">
              <Settings className="w-5 h-5" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              All Complaints Management
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review reported leakages, approve or reject submissions, update progress, and resolve repairs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Dashboard Overview
          </Link>
          <button
            type="button"
            onClick={fetchAllComplaints}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <div className="bg-blue-900 text-white px-4 py-2 rounded-2xl text-xs font-bold">
            Total: {complaints.length}
          </div>
        </div>
      </div>

      <AdminComplaintsSection
        complaints={complaints}
        isLoading={isLoading}
        errorMessage={errorMessage}
        onRetry={fetchAllComplaints}
        onSelectComplaint={handleOpenDetail}
        onApproveComplaint={handleApproveComplaint}
        approvingId={approvingId}
      />

      <ComplaintDetailModal
        complaint={selectedComplaint}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUpdated={handleComplaintUpdated}
      />
    </div>
  )
}
