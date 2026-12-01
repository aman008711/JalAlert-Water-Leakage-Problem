import Complaint from '../models/Complaint.js'
import generateComplaintId from '../utils/generateComplaintId.js'
import { removeUploadedFile } from '../middleware/uploadMiddleware.js'
import { findComplaintByIdentifier, buildFileUrl } from '../utils/complaintHelpers.js'

// @desc    Submit a new water leakage complaint
// @route   POST /api/complaints
// @access  Private (Citizen)
export const createComplaint = async (req, res, next) => {
  try {
    const { title, category, description, address, city } = req.body || {}

    const requiredFields = { title, category, description, address, city }
    const missingFields = Object.entries(requiredFields)
      .filter(([, value]) => typeof value !== 'string' || !value.trim())
      .map(([key]) => key)

    if (missingFields.length > 0) {
      await removeUploadedFile(req.file?.path)
      res.status(400)
      return next(
        new Error(`Missing required fields: ${missingFields.join(', ')}`)
      )
    }

    const imageUrl = req.file ? buildFileUrl(req, req.file.filename) : undefined

    // Retry if a concurrent write somehow hits duplicate complaintId
    let complaint = null
    for (let attempt = 0; attempt < 3; attempt++) {
      const complaintId = await generateComplaintId()
      try {
        complaint = await Complaint.create({
          complaintId,
          user: req.user._id,
          title: title.trim(),
          category: category.trim(),
          description: description.trim(),
          address: address.trim(),
          city: city.trim(),
          image: imageUrl,
          status: 'Pending',
          statusHistory: [
            {
              previousStatus: null,
              newStatus: 'Pending',
              updatedBy: req.user._id,
              updatedByName: req.user.name,
              updatedByRole: req.user.role,
              remarks: 'Complaint submitted by citizen',
              updatedAt: new Date()
            }
          ]
        })
        break
      } catch (createErr) {
        if (createErr.code === 11000 && createErr.keyPattern?.complaintId && attempt < 2) {
          continue
        }
        throw createErr
      }
    }

    const populatedComplaint = await Complaint.findById(complaint._id)
      .select('-internalNotes')
      .populate('user', 'name email phone role')
      .populate('statusHistory.updatedBy', 'name role employeeId')

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      imageUrl: populatedComplaint.image || null,
      complaint: populatedComplaint
    })
  } catch (error) {
    await removeUploadedFile(req.file?.path)
    if (error.statusCode) res.status(error.statusCode)
    next(error)
  }
}

// @desc    Get complaints submitted by the logged-in citizen
// @route   GET /api/complaints/my
// @access  Private (Citizen)
export const getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id })
      .select('-internalNotes')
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

// @desc    Get single complaint details (Owner Citizen or Admin)
// @route   GET /api/complaints/:id
// @access  Private
export const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await findComplaintByIdentifier(req.params.id, true)

    const isOwner = complaint.user?._id?.toString() === req.user._id.toString()
    const isAdmin = req.user.role === 'admin'

    if (!isOwner && !isAdmin) {
      res.status(403)
      return next(new Error('Not authorized to access this complaint'))
    }

    let responseComplaint = complaint
    if (req.user.role === 'citizen') {
      const obj = complaint.toObject()
      delete obj.internalNotes
      responseComplaint = obj
    }

    res.status(200).json({
      success: true,
      complaint: responseComplaint
    })
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode)
    next(error)
  }
}
