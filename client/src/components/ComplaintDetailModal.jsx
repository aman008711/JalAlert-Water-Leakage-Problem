import { useState, useEffect } from 'react'
import {
  X,
  MapPin,
  User,
  Phone,
  Mail,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Wrench,
  Upload,
  ThumbsUp,
  XCircle,
  PlayCircle,
  MessageSquarePlus,
  StickyNote,
  AlertTriangle,
  History,
  ArrowRight
} from 'lucide-react'
import StatusBadge from './StatusBadge'
import { useAuth } from '../context/AuthContext'
import { useNotification } from '../context/NotificationContext'
import { adminAPI } from '../services/api'
import { formatDateTime, getApiErrorMessage } from '../utils/constants'

export default function ComplaintDetailModal({ complaint, isOpen, onClose, onUpdated }) {
  const { isAdmin, isMunicipalAdmin } = useAuth()
  const { notifySuccess, notifyError } = useNotification()

  const [assignedWorker, setAssignedWorker] = useState(complaint?.assignedWorker || '')
  const [rejectionReason, setRejectionReason] = useState('')
  const [progressNote, setProgressNote] = useState(complaint?.progressNote || '')
  const [statusRemarks, setStatusRemarks] = useState('')
  const [internalNote, setInternalNote] = useState('')
  const [resolutionFile, setResolutionFile] = useState(null)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)
  const [isAssigning, setIsAssigning] = useState(false)
  const [isAddingNote, setIsAddingNote] = useState(false)

  useEffect(() => {
    if (complaint?._id) {
      setAssignedWorker(complaint.assignedWorker || '')
      setProgressNote(complaint.progressNote || '')
      setRejectionReason('')
      setStatusRemarks('')
      setInternalNote('')
      setResolutionFile(null)
    }
  }, [complaint?._id, complaint?.assignedWorker, complaint?.progressNote])

  if (!isOpen || !complaint) return null

  const submitStatusTransition = async (statusValue, extraFields = {}) => {
    setIsUpdatingStatus(true)
    try {
      let payload
      if (resolutionFile) {
        payload = new FormData()
        payload.append('status', statusValue)
        if (extraFields.rejectionReason) {
          payload.append('rejectionReason', extraFields.rejectionReason)
        }
        if (extraFields.progressNote) {
          payload.append('progressNote', extraFields.progressNote)
        }
        if (extraFields.remarks) {
          payload.append('remarks', extraFields.remarks)
        }
        payload.append('resolutionImage', resolutionFile)
      } else {
        payload = {
          status: statusValue,
          ...extraFields
        }
      }

      const { data } = await adminAPI.updateStatus(complaint._id, payload)
      notifySuccess(data?.message || `Complaint updated to ${statusValue}`)
      if (typeof onUpdated === 'function' && data?.complaint) {
        onUpdated(data.complaint)
      }
      setResolutionFile(null)
      setRejectionReason('')
      setStatusRemarks('')
    } catch (error) {
      notifyError(getApiErrorMessage(error, 'Failed to update complaint'))
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const handleReject = async (e) => {
    e.preventDefault()
    if (!rejectionReason.trim()) {
      notifyError('Please provide a reason for rejecting this complaint.')
      return
    }
    await submitStatusTransition('Rejected', { rejectionReason: rejectionReason.trim() })
  }

  const handleUpdateProgress = async (e) => {
    e.preventDefault()
    if (!progressNote.trim()) {
      notifyError('Please enter a progress update note.')
      return
    }
    await submitStatusTransition('In Progress', { progressNote: progressNote.trim() })
  }

  const handleAssignWorker = async (e) => {
    e.preventDefault()
    if (!assignedWorker.trim()) {
      notifyError('Please enter a maintenance worker or squad name.')
      return
    }

    setIsAssigning(true)
    try {
      const { data } = await adminAPI.assignWorker(complaint._id, assignedWorker.trim())
      notifySuccess(data?.message || 'Maintenance worker assigned successfully')
      if (typeof onUpdated === 'function' && data?.complaint) {
        onUpdated(data.complaint)
      }
    } catch (error) {
      notifyError(getApiErrorMessage(error, 'Failed to assign worker'))
    } finally {
      setIsAssigning(false)
    }
  }

  const handleAddInternalNote = async (e) => {
    e.preventDefault()
    if (!internalNote.trim()) {
      notifyError('Please enter an internal note before saving.')
      return
    }

    setIsAddingNote(true)
    try {
      const { data } = await adminAPI.addInternalNote(complaint._id, internalNote.trim())
      notifySuccess(data?.message || 'Internal note saved')
      setInternalNote('')
      if (typeof onUpdated === 'function' && data?.complaint) {
        onUpdated(data.complaint)
      }
    } catch (error) {
      notifyError(getApiErrorMessage(error, 'Failed to add internal note'))
    } finally {
      setIsAddingNote(false)
    }
  }

  const showInternalNotes = isAdmin || isMunicipalAdmin

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-100 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-sky-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-xs font-mono tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full text-white">
              {complaint.complaintId}
            </span>
            <StatusBadge status={complaint.status} size="sm" />
          </div>
          <h2 className="text-xl font-bold text-white pr-8">{complaint.title}</h2>
          <p className="text-sky-200 text-sm mt-1">{complaint.category}</p>
        </div>

        {/* Content Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          {/* Site Photograph */}
          {complaint.image ? (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Reported Leakage Photograph
              </h4>
              <div className="rounded-2xl overflow-hidden border border-slate-200 max-h-64 bg-slate-100">
                <img
                  src={complaint.image}
                  alt={complaint.title}
                  className="w-full h-64 object-cover"
                />
              </div>
            </div>
          ) : (
            <div className="p-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center text-slate-400 text-sm">
              No photograph uploaded for this complaint
            </div>
          )}

          {/* Description */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Issue Description
            </h4>
            <p className="text-slate-700 bg-slate-50 p-4 rounded-xl text-sm leading-relaxed border border-slate-100">
              {complaint.description}
            </p>
          </div>

          {/* Rejection Reason & Progress Update */}
          {complaint.status === 'Rejected' && complaint.rejectionReason && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Rejection Reason
              </h4>
              <p className="text-sm text-rose-900">{complaint.rejectionReason}</p>
            </div>
          )}

          {complaint.progressNote && (
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                <PlayCircle className="w-4 h-4" /> Latest Progress Update
              </h4>
              <p className="text-sm text-slate-800">{complaint.progressNote}</p>
            </div>
          )}

          {/* Location & Reporter Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100/70">
              <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-2 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-blue-600" /> Location Details
              </h4>
              <p className="text-sm font-medium text-slate-800">{complaint.address}</p>
              <p className="text-xs text-slate-500 mt-0.5">{complaint.city}</p>
            </div>

            <div className="bg-sky-50/50 p-4 rounded-2xl border border-sky-100/70">
              <h4 className="text-xs font-bold uppercase tracking-wider text-sky-900 mb-2 flex items-center gap-1.5">
                <User className="w-4 h-4 text-sky-600" /> Reporter Details
              </h4>
              <p className="text-sm font-medium text-slate-800">
                {complaint.user?.name || 'Citizen'}
              </p>
              {complaint.user?.email && (
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {complaint.user.email}
                </p>
              )}
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {complaint.user?.phone || 'N/A'}
              </p>
            </div>
          </div>

          {/* Assignment & Timestamps */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1">
                <Wrench className="w-4 h-4 text-indigo-600" /> Assigned Maintenance Worker
              </span>
              <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Submitted: {formatDateTime(complaint.createdAt)}
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-900">
              {complaint.assignedWorker || 'Unassigned'}
            </p>
            {complaint.updatedAt && (
              <p className="text-[11px] text-slate-500">
                Last Updated: {formatDateTime(complaint.updatedAt)}
              </p>
            )}
          </div>

          {/* After-Repair Resolution Image */}
          {complaint.resolutionImage && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> After-Repair Resolution Photograph
              </h4>
              <div className="rounded-2xl overflow-hidden border border-emerald-200 max-h-56 bg-slate-100">
                <img
                  src={complaint.resolutionImage}
                  alt="Resolution proof"
                  className="w-full h-56 object-cover"
                />
              </div>
            </div>
          )}

          {/* Complaint Status History */}
          {complaint.statusHistory?.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <History className="w-4 h-4 text-blue-600" /> Complaint Status History
              </h4>
              <div className="space-y-2.5">
                {complaint.statusHistory.map((entry, idx) => {
                  const actorName = entry.updatedBy?.name || entry.updatedByName || 'System'
                  const actorRole = entry.updatedBy?.role || entry.updatedByRole
                  return (
                    <div
                      key={entry._id || idx}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-slate-500">
                            {entry.previousStatus || 'Initial Submission'}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                          <StatusBadge status={entry.newStatus} size="sm" />
                        </div>
                        <span className="text-[11px] font-mono text-slate-500">
                          {formatDateTime(entry.updatedAt)}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-600">
                        Updated By: <strong className="text-slate-800">{actorName}</strong>
                        {actorRole ? ` (${actorRole.replace('_', ' ')})` : ''}
                      </p>

                      {entry.remarks && (
                        <p className="text-xs text-slate-700 bg-white px-3 py-2 rounded-xl border border-slate-100">
                          Remarks: {entry.remarks}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Internal Notes History (Admin & Municipal Admin only) */}
          {showInternalNotes && complaint.internalNotes?.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <StickyNote className="w-4 h-4 text-amber-600" /> Internal Administrative Notes
              </h4>
              <div className="space-y-2">
                {complaint.internalNotes.map((entry, idx) => (
                  <div
                    key={entry._id || idx}
                    className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80 text-xs space-y-1"
                  >
                    <p className="text-slate-800 font-medium">{entry.note}</p>
                    <p className="text-[11px] text-slate-500">
                      {entry.addedByName || 'Administrator'} • {formatDateTime(entry.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Admin Actions Section */}
          {isAdmin && (
            <div className="border border-blue-200 bg-blue-50/60 rounded-2xl p-4 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-blue-950 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-600" /> Admin Controls &amp; Workflow
              </h4>

              {/* Optional Remarks for Status History */}
              {['Pending', 'Approved', 'Assigned', 'In Progress'].includes(complaint.status) && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Optional Status Remarks (Recorded in Status History)
                  </label>
                  <input
                    type="text"
                    value={statusRemarks}
                    onChange={(e) => setStatusRemarks(e.target.value)}
                    placeholder="Optional remarks shown in complaint timeline..."
                    className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              {/* Step 1: Pending -> Approve or Reject with Reason */}
              {complaint.status === 'Pending' && (
                <div className="space-y-3 bg-white p-4 rounded-xl border border-blue-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      Initial Triage Decision
                    </span>
                    <button
                      type="button"
                      disabled={isUpdatingStatus}
                      onClick={() =>
                        submitStatusTransition('Approved', {
                          ...(statusRemarks.trim() ? { remarks: statusRemarks.trim() } : {})
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" /> Approve Complaint
                    </button>
                  </div>

                  <form onSubmit={handleReject} className="space-y-2 pt-2 border-t border-slate-100">
                    <label className="block text-[11px] font-semibold text-slate-700">
                      Reject Complaint with Reason
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Enter clear reason for rejecting..."
                        className="flex-1 text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                      <button
                        type="submit"
                        disabled={isUpdatingStatus}
                        className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject Complaint
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Step 2: Approved / Assigned -> Mark In Progress */}
              {(complaint.status === 'Approved' || complaint.status === 'Assigned') && (
                <div className="bg-white p-4 rounded-xl border border-blue-100 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-slate-800">Start Repair Work</p>
                      <p className="text-[11px] text-slate-500">
                        Move this approved complaint into active progress.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isUpdatingStatus}
                      onClick={() =>
                        submitStatusTransition('In Progress', {
                          progressNote: progressNote.trim() || 'Repair team mobilized on site.',
                          ...(statusRemarks.trim() ? { remarks: statusRemarks.trim() } : {})
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer"
                    >
                      <PlayCircle className="w-3.5 h-3.5" /> Mark as In Progress
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: In Progress -> Update Progress or Mark Resolved */}
              {complaint.status === 'In Progress' && (
                <div className="bg-white p-4 rounded-xl border border-blue-100 space-y-3">
                  <form onSubmit={handleUpdateProgress} className="space-y-2">
                    <label className="block text-[11px] font-semibold text-slate-700">
                      Update Complaint Progress
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={progressNote}
                        onChange={(e) => setProgressNote(e.target.value)}
                        placeholder="e.g. Excavated site, replacing damaged valve..."
                        className="flex-1 text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <button
                        type="submit"
                        disabled={isUpdatingStatus}
                        className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer"
                      >
                        Save Progress
                      </button>
                    </div>
                  </form>

                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <label className="flex items-center gap-2 flex-1 text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-600 cursor-pointer hover:border-emerald-500">
                      <Upload className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">
                        {resolutionFile ? resolutionFile.name : 'Optional resolution proof photo...'}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={(e) => setResolutionFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      disabled={isUpdatingStatus}
                      onClick={() =>
                        submitStatusTransition('Resolved', {
                          progressNote:
                            progressNote.trim() || 'Water leakage repaired and verified.',
                          ...(statusRemarks.trim() ? { remarks: statusRemarks.trim() } : {})
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Mark as Resolved
                    </button>
                  </div>
                </div>
              )}

              {/* Optional Maintenance Worker Assignment */}
              {['Approved', 'Assigned', 'In Progress'].includes(complaint.status) && (
                <form onSubmit={handleAssignWorker} className="flex flex-col sm:flex-row gap-2">
                  <div className="flex-1">
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Assign Maintenance Worker / Squad
                    </label>
                    <input
                      type="text"
                      value={assignedWorker}
                      onChange={(e) => setAssignedWorker(e.target.value)}
                      placeholder="e.g. North Zone Rapid Repair Squad"
                      className="w-full text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isAssigning}
                    className="sm:self-end inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition disabled:opacity-60 cursor-pointer"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    {isAssigning ? 'Assigning...' : 'Assign Worker'}
                  </button>
                </form>
              )}

              {/* Add Internal Note */}
              <form
                onSubmit={handleAddInternalNote}
                className="space-y-2 pt-3 border-t border-blue-200/70"
              >
                <label className="block text-[11px] font-semibold text-slate-700">
                  Add Internal Administrative Note
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                    placeholder="Private admin note (not shown to citizens)..."
                    className="flex-1 text-xs bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={isAddingNote}
                    className="inline-flex items-center justify-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition disabled:opacity-60 cursor-pointer"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    {isAddingNote ? 'Adding...' : 'Add Internal Note'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-sm font-semibold transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
