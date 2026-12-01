import crypto from 'crypto'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Complaint, { COMPLAINT_STATUSES } from '../models/Complaint.js'
import generateToken from '../utils/generateToken.js'
import generateEmployeeId from '../utils/generateEmployeeId.js'
import { findComplaintByIdentifier } from '../utils/complaintHelpers.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^\+?[0-9\s-]{10,15}$/
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const formatAccountResponse = (user) => ({
  id: user._id,
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  isActive: user.isActive !== false,
  department: user.department || 'Municipal Water Directorate',
  ...(user.employeeId ? { employeeId: user.employeeId } : {}),
  createdAt: user.createdAt
})

const verifySetupSecret = (providedSecret, expectedSecret) => {
  if (typeof providedSecret !== 'string' || !providedSecret) {
    return false
  }
  const providedDigest = crypto.createHash('sha256').update(providedSecret).digest()
  const expectedDigest = crypto.createHash('sha256').update(expectedSecret).digest()
  return crypto.timingSafeEqual(providedDigest, expectedDigest)
}

const validateAccountPayload = ({ name, email, phone, password }) => {
  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !email.trim() ||
    typeof phone !== 'string' ||
    !phone.trim() ||
    typeof password !== 'string' ||
    !password
  ) {
    return { error: 'All fields (name, email, phone, password) are required' }
  }

  const trimmedName = name.trim()
  const normalizedEmail = email.trim().toLowerCase()
  const trimmedPhone = phone.trim()

  if (trimmedName.length < 2) {
    return { error: 'Name must be at least 2 characters long' }
  }
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return { error: 'Please provide a valid email address' }
  }
  if (!PHONE_REGEX.test(trimmedPhone)) {
    return { error: 'Please provide a valid phone number (10 to 15 digits)' }
  }
  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters long' }
  }

  return {
    data: {
      name: trimmedName,
      email: normalizedEmail,
      phone: trimmedPhone,
      password
    }
  }
}

// @desc    Check whether initial Municipal Administrator setup is still available
// @route   GET /api/municipal-admin/setup-status
// @access  Public
export const getSetupStatus = async (_req, res, next) => {
  try {
    const existingMunicipalAdmin = await User.exists({ role: 'municipal_admin' })
    const setupConfigured = Boolean(process.env.MUNICIPAL_SETUP_SECRET?.trim())

    res.status(200).json({
      success: true,
      setupAvailable: !existingMunicipalAdmin && setupConfigured
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Secure one-time initial Municipal Administrator account setup
// @route   POST /api/municipal-admin/setup
// @access  Public (only before any municipal_admin exists, requires MUNICIPAL_SETUP_SECRET)
export const setupInitialMunicipalAdmin = async (req, res, next) => {
  try {
    const configuredSecret = process.env.MUNICIPAL_SETUP_SECRET?.trim()
    if (!configuredSecret) {
      res.status(503)
      return next(new Error('Municipal Administrator setup is not configured on the server'))
    }

    const existingMunicipalAdmin = await User.exists({ role: 'municipal_admin' })
    if (existingMunicipalAdmin) {
      res.status(403)
      return next(
        new Error('Municipal Administrator initial setup is already completed and permanently disabled')
      )
    }

    const { setupSecret, name, email, phone, password, department } = req.body || {}

    if (!verifySetupSecret(setupSecret, configuredSecret)) {
      res.status(403)
      return next(new Error('Invalid Municipal Administrator setup secret'))
    }

    const validation = validateAccountPayload({ name, email, phone, password })
    if (validation.error) {
      res.status(400)
      return next(new Error(validation.error))
    }

    const existingUser = await User.findOne({ email: validation.data.email })
    if (existingUser) {
      res.status(409)
      return next(new Error('An account with this email already exists'))
    }

    const municipalAdmin = await User.create({
      ...validation.data,
      role: 'municipal_admin',
      department:
        typeof department === 'string' && department.trim()
          ? department.trim()
          : 'Municipal Water Directorate'
    })

    const token = generateToken(municipalAdmin._id, municipalAdmin.role)

    res.status(201).json({
      success: true,
      message: 'Initial Municipal Administrator account created successfully',
      token,
      user: formatAccountResponse(municipalAdmin)
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Authenticate Municipal Administrator and issue JWT
// @route   POST /api/municipal-admin/login
// @access  Public (role-restricted to municipal_admin)
export const loginMunicipalAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body || {}

    if (
      typeof email !== 'string' ||
      !email.trim() ||
      typeof password !== 'string' ||
      !password
    ) {
      res.status(400)
      return next(new Error('Email and password are required'))
    }

    const normalizedEmail = email.trim().toLowerCase()
    const user = await User.findOne({ email: normalizedEmail }).select('+password')

    if (!user || !(await user.matchPassword(password))) {
      res.status(401)
      return next(new Error('Invalid email or password'))
    }

    if (user.role !== 'municipal_admin') {
      res.status(403)
      return next(
        new Error('Access denied: only Municipal Administrator accounts can sign in here')
      )
    }

    if (user.isActive === false) {
      res.status(403)
      return next(new Error('Account is deactivated'))
    }

    const token = generateToken(user._id, user.role)

    res.status(200).json({
      success: true,
      message: 'Municipal Administrator login successful',
      token,
      user: formatAccountResponse(user)
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get Municipal Administrator overview statistics and recent complaints
// @route   GET /api/municipal-admin/dashboard
// @access  Private (municipal_admin only)
export const getMunicipalDashboard = async (_req, res, next) => {
  try {
    const [statusCounts, recentComplaints, totalAdmins] = await Promise.all([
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
        .limit(5),
      User.countDocuments({ role: 'admin' })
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
        rejected: countsByStatus['Rejected'],
        totalAdmins
      },
      recentComplaints
    })
  } catch (error) {
    next(error)
  }
}

// @desc    List all administrator accounts
// @route   GET /api/municipal-admin/admins
// @access  Private (municipal_admin only)
export const getManagedAdmins = async (_req, res, next) => {
  try {
    const adminUsers = await User.find({ role: 'admin' }).sort({ createdAt: -1 })
    const admins = adminUsers.map((adminUser) => formatAccountResponse(adminUser))

    res.status(200).json({
      success: true,
      count: admins.length,
      admins
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Create a new administrator account
// @route   POST /api/municipal-admin/admins
// @access  Private (municipal_admin only)
export const createManagedAdmin = async (req, res, next) => {
  try {
    const { name, email, phone, password, department, employeeId } = req.body || {}

    const validation = validateAccountPayload({ name, email, phone, password })
    if (validation.error) {
      res.status(400)
      return next(new Error(validation.error))
    }

    const normalizedEmployeeId =
      typeof employeeId === 'string' && employeeId.trim()
        ? employeeId.trim().toUpperCase()
        : await generateEmployeeId()

    const existingUser = await User.findOne({
      $or: [
        { email: validation.data.email },
        { employeeId: normalizedEmployeeId }
      ]
    })
    if (existingUser) {
      res.status(409)
      return next(new Error('An account with this email or Employee ID already exists'))
    }

    const adminUser = await User.create({
      ...validation.data,
      role: 'admin',
      isActive: true,
      employeeId: normalizedEmployeeId,
      department:
        typeof department === 'string' && department.trim()
          ? department.trim()
          : 'Municipal Administration'
    })

    res.status(201).json({
      success: true,
      message: 'Administrator account created successfully',
      admin: formatAccountResponse(adminUser)
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Toggle an administrator account's active status
// @route   PATCH /api/municipal-admin/admins/:id/status
// @access  Private (municipal_admin only)
export const toggleManagedAdminStatus = async (req, res, next) => {
  try {
    const { id } = req.params
    const { isActive } = req.body || {}

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400)
      return next(new Error('Invalid administrator ID'))
    }

    if (typeof isActive !== 'boolean') {
      res.status(400)
      return next(new Error('isActive boolean is required'))
    }

    const adminUser = await User.findOneAndUpdate(
      { _id: id, role: 'admin' },
      { isActive },
      { new: true }
    )
    if (!adminUser) {
      res.status(404)
      return next(new Error('Administrator account not found'))
    }

    res.status(200).json({
      success: true,
      message: `Administrator account ${isActive ? 'activated' : 'deactivated'} successfully`,
      admin: formatAccountResponse(adminUser)
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Delete an administrator account
// @route   DELETE /api/municipal-admin/admins/:id
// @access  Private (municipal_admin only)
export const deleteManagedAdmin = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400)
      return next(new Error('Invalid administrator ID'))
    }

    const deleted = await User.findOneAndDelete({ _id: id, role: 'admin' })
    if (!deleted) {
      res.status(404)
      return next(new Error('Administrator account not found'))
    }

    res.status(200).json({
      success: true,
      message: 'Administrator account removed successfully'
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get all city complaints for Municipal Administrator oversight
// @route   GET /api/municipal-admin/complaints
// @access  Private (municipal_admin only)
export const getMunicipalAllComplaints = async (req, res, next) => {
  try {
    const { status, city, category, search } = req.query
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

    if (category && category.trim()) {
      filter.category = { $regex: escapeRegex(category.trim()), $options: 'i' }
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

// @desc    Get single complaint detail for Municipal Administrator oversight
// @route   GET /api/municipal-admin/complaints/:id
// @access  Private (municipal_admin only)
export const getMunicipalComplaintById = async (req, res, next) => {
  try {
    const complaint = await findComplaintByIdentifier(req.params.id, true)
    res.status(200).json({
      success: true,
      complaint
    })
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode)
    next(error)
  }
}
