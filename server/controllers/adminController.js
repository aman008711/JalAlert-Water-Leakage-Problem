import Complaint, { COMPLAINT_STATUSES } from '../models/Complaint.js'
import { removeUploadedFile } from '../middleware/uploadMiddleware.js'
import { findComplaintByIdentifier, buildFileUrl } from '../utils/complaintHelpers.js'

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Enforce complaint status flow: Pending -> Approved -> In Progress -> Resolved, Pending -> Rejected
const ALLOWED_STATUS_TRANSITIONS = {
  Pending: ['Pending', 'Approved', 'Rejected'],
  Approved: ['Approved', 'Assigned', 'In Progress'],
  Assigned: ['Assigned', 'In Progress'],
  'In Progress': ['In Progress', 'Resolved'],
  Resolved: ['Resolved'],
  Rejected: ['Rejected']
}

// @desc    Get all complaints with optional filtering (Status, Category, Search/ID, Submission Date)
// @route   GET /api/admin/complaints
// @access  Private (Admin only)
export const getAllComplaints = async (req, res, next) => {
  try {
    const { status, city, category, search, date } = req.query
    const filter = {}

    if (status && status !== 'All') {
      if (!COMPLAINT_STATUSES.includes(status)) {
        res.status(400)
        return next(new Error(`Invalid status filter: ${status}`))
      }
      filter.status = status
    }

    if (city && city.trim()) {
      filter.city = { $regex: escapeRegex(city.trim()), $options: 'i' }
    }

    if (category && category !== 'All' && category.trim()) {
      filter.category = { $regex: `^${escapeRegex(category.trim())}$`, $options: 'i' }
    }

    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      const startOfDay = new Date(`${date.trim()}T00:00:00.000Z`)
      const endOfDay = new Date(`${date.trim()}T23:59:59.999Z`)
      // Widen window +/-12h if local timezone offset differs, or match exact date filter cleanly
      filter.createdAt = { $gte: startOfDay, $lte: endOfDay }
    }

    if (search && search.trim()) {
      const pattern = { $regex: escapeRegex(search.trim()), $options: 'i' }
      filter.$or = [
        { complaintId: pattern },
        { title: pattern },
        { address: pattern },
        { city: pattern },
        { category: pattern }
      ]
    }

    const complaints = await Complaint.find(filter)
      .populate('user', 'name email phone role')
      .populate('statusHistory.updatedBy', 'name role employeeId')
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Update complaint status, progress, rejection reason, or resolution proof
// @route   PUT /api/admin/complaints/:id/status
// @access  Private (Admin only)
export const updateComplaintStatus = async (req, res, next) => {
  try {
    const {
      status,
      rejectionReason,
      progressNote,
      remarks,
      internalNote,
      resolutionImage
    } = req.body || {}

    if (typeof status !== 'string' || !status.trim()) {
      await removeUploadedFile(req.file?.path)
      res.status(400)
      return next(new Error('Status is required'))
    }

    const trimmedStatus = status.trim()
    if (!COMPLAINT_STATUSES.includes(trimmedStatus)) {
      await removeUploadedFile(req.file?.path)
      res.status(400)
      return next(
        new Error(
          `Invalid status "${trimmedStatus}". Allowed values: ${COMPLAINT_STATUSES.join(', ')}`
        )
      )
    }

    const complaint = await findComplaintByIdentifier(req.params.id, true)
    const previousStatus = complaint.status
    const allowedNext = ALLOWED_STATUS_TRANSITIONS[previousStatus] || []

    if (!allowedNext.includes(trimmedStatus)) {
      await removeUploadedFile(req.file?.path)
      res.status(400)
      return next(
        new Error(
          `Invalid status transition from "${previousStatus}" to "${trimmedStatus}"`
        )
      )
    }

    if (trimmedStatus === 'Rejected') {
      const reason = typeof rejectionReason === 'string' ? rejectionReason.trim() : ''
      if (!reason) {
        await removeUploadedFile(req.file?.path)
        res.status(400)
        return next(new Error('Rejection reason is required when rejecting a complaint'))
      }
      complaint.rejectionReason = reason
    }

    complaint.status = trimmedStatus

    if (typeof progressNote === 'string' && progressNote.trim()) {
      complaint.progressNote = progressNote.trim()
    }

    if (typeof internalNote === 'string' && internalNote.trim()) {
      complaint.internalNotes.push({
        note: internalNote.trim(),
        addedBy: req.user._id,
        addedByName: req.user.name
      })
    }

    const historyRemarks =
      (typeof remarks === 'string' && remarks.trim()) ||
      (trimmedStatus === 'Rejected' ? complaint.rejectionReason : '') ||
      (typeof progressNote === 'string' && progressNote.trim()) ||
      ''

    if (previousStatus !== trimmedStatus || historyRemarks) {
      complaint.statusHistory.push({
        previousStatus,
        newStatus: trimmedStatus,
        updatedBy: req.user._id,
        updatedByName: req.user.name,
        updatedByRole: req.user.role,
        ...(historyRemarks ? { remarks: historyRemarks } : {}),
        updatedAt: new Date()
      })
    }

    if (req.file) {
      complaint.resolutionImage = buildFileUrl(req, req.file.filename)
    } else if (typeof resolutionImage === 'string' && resolutionImage.trim()) {
      complaint.resolutionImage = resolutionImage.trim()
    }

    await complaint.save()
    await complaint.populate('statusHistory.updatedBy', 'name role employeeId')

    res.status(200).json({
      success: true,
      message: 'Complaint updated successfully',
      complaint
    })
  } catch (error) {
    await removeUploadedFile(req.file?.path)
    if (error.statusCode) res.status(error.statusCode)
    next(error)
  }
}

// @desc    Add an internal administrative note to a complaint
// @route   POST /api/admin/complaints/:id/notes
// @access  Private (Admin only)
export const addComplaintInternalNote = async (req, res, next) => {
  try {
    const { note } = req.body || {}
    if (typeof note !== 'string' || !note.trim()) {
      res.status(400)
      return next(new Error('Internal note content is required'))
    }

    const complaint = await findComplaintByIdentifier(req.params.id, true)
    complaint.internalNotes.push({
      note: note.trim(),
      addedBy: req.user._id,
      addedByName: req.user.name
    })

    await complaint.save()

    res.status(201).json({
      success: true,
      message: 'Internal note added successfully',
      complaint
    })
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode)
    next(error)
  }
}

// @desc    Assign a maintenance worker to an approved/active complaint
// @route   PUT /api/admin/complaints/:id/assign
// @access  Private (Admin only)
export const assignWorker = async (req, res, next) => {
  try {
    const { assignedWorker } = req.body || {}

    if (typeof assignedWorker !== 'string' || !assignedWorker.trim()) {
      res.status(400)
      return next(new Error('assignedWorker is required'))
    }

    const complaint = await findComplaintByIdentifier(req.params.id, true)
    const previousStatus = complaint.status
    complaint.assignedWorker = assignedWorker.trim()

    if (complaint.status === 'Approved') {
      complaint.status = 'Assigned'
    }

    complaint.statusHistory.push({
      previousStatus,
      newStatus: complaint.status,
      updatedBy: req.user._id,
      updatedByName: req.user.name,
      updatedByRole: req.user.role,
      remarks: `Assigned maintenance worker: ${complaint.assignedWorker}`,
      updatedAt: new Date()
    })

    await complaint.save()
    await complaint.populate('statusHistory.updatedBy', 'name role employeeId')

    res.status(200).json({
      success: true,
      message: 'Maintenance worker assigned successfully',
      complaint
    })
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode)
    next(error)
  }
}

// @desc    Get admin dashboard complaint statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
export const getAdminDashboard = async (_req, res, next) => {
  try {
    const [statusCounts, recentComplaints] = await Promise.all([
      Complaint.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),
      Complaint.find()
        .populate('user', 'name email phone role')
        .sort({ createdAt: -1 })
        .limit(5)
    ])

    const countsByStatus = Object.fromEntries(
      COMPLAINT_STATUSES.map((st) => [st, 0])
    )
    let total = 0

    for (const entry of statusCounts) {
      if (entry._id in countsByStatus) {
        countsByStatus[entry._id] = entry.count
      }
      total += entry.count
    }

    res.status(200).json({
      success: true,
      stats: {
        total,
        pending: countsByStatus['Pending'],
        approved: countsByStatus['Approved'],
        assigned: countsByStatus['Assigned'],
        inProgress: countsByStatus['In Progress'],
        resolved: countsByStatus['Resolved'],
        rejected: countsByStatus['Rejected']
      },
      recentComplaints
    })
  } catch (error) {
    next(error)
  }
}
