import mongoose from 'mongoose'
import Complaint from '../models/Complaint.js'

const READABLE_ID_REGEX = /^JAL-\d{4}-\d+$/i

export const findComplaintByIdentifier = async (id, populateUser = false) => {
  let query = null

  if (READABLE_ID_REGEX.test(id)) {
    query = Complaint.findOne({ complaintId: id.toUpperCase() })
  } else if (mongoose.Types.ObjectId.isValid(id)) {
    query = Complaint.findById(id)
  } else {
    const err = new Error('Invalid complaint ID format')
    err.statusCode = 400
    throw err
  }

  if (populateUser) {
    query = query
      .populate('user', 'name email phone role')
      .populate('statusHistory.updatedBy', 'name role employeeId')
  }

  const complaint = await query
  if (!complaint) {
    const err = new Error('Complaint not found')
    err.statusCode = 404
    throw err
  }

  return complaint
}

export const buildFileUrl = (req, filename) => {
  if (!filename) return undefined
  return `${req.protocol}://${req.get('host')}/uploads/${filename}`
}
