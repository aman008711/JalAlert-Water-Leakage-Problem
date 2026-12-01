import User from '../models/User.js'
import generateToken from '../utils/generateToken.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^\+?[0-9\s-]{10,15}$/

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  isActive: user.isActive !== false,
  ...(user.department ? { department: user.department } : {}),
  ...(user.employeeId ? { employeeId: user.employeeId } : {}),
  createdAt: user.createdAt
})

// @desc    Register a new citizen account
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, phone, password, role } = req.body || {}

    if (role && role !== 'citizen') {
      res.status(403)
      return next(new Error('Public registration cannot assign elevated roles'))
    }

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
      res.status(400)
      return next(new Error('All fields (name, email, phone, password) are required'))
    }

    const trimmedName = name.trim()
    const normalizedEmail = email.trim().toLowerCase()
    const trimmedPhone = phone.trim()

    if (trimmedName.length < 2) {
      res.status(400)
      return next(new Error('Name must be at least 2 characters long'))
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      res.status(400)
      return next(new Error('Please provide a valid email address'))
    }

    if (!PHONE_REGEX.test(trimmedPhone)) {
      res.status(400)
      return next(new Error('Please provide a valid phone number (10 to 15 digits)'))
    }

    if (password.length < 6) {
      res.status(400)
      return next(new Error('Password must be at least 6 characters long'))
    }

    const existingUser = await User.findOne({ email: normalizedEmail })
    if (existingUser) {
      res.status(409)
      return next(new Error('An account with this email already exists'))
    }

    // Force citizen role regardless of request payload
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      phone: trimmedPhone,
      password,
      role: 'citizen'
    })

    const token = generateToken(user._id, user.role)

    res.status(201).json({
      success: true,
      message: 'Citizen registered successfully',
      token,
      user: formatUserResponse(user)
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Authenticate user and return JWT
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { identifier, email, password } = req.body || {}
    const rawLogin =
      typeof identifier === 'string' && identifier.trim()
        ? identifier.trim()
        : typeof email === 'string'
          ? email.trim()
          : ''

    if (!rawLogin || typeof password !== 'string' || !password) {
      res.status(400)
      return next(new Error('Email or Employee ID and password are required'))
    }

    const query = rawLogin.includes('@')
      ? { email: rawLogin.toLowerCase() }
      : { employeeId: rawLogin.toUpperCase() }

    const user = await User.findOne(query).select('+password')

    if (!user || !(await user.matchPassword(password))) {
      res.status(401)
      return next(new Error('Invalid credentials'))
    }

    if (user.isActive === false) {
      res.status(403)
      return next(new Error('Account is deactivated. Please contact your Municipal Administrator'))
    }

    const token = generateToken(user._id, user.role)

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: formatUserResponse(user)
    })
  } catch (error) {
    next(error)
  }
}

// @desc    Get currently authenticated user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    if (!req.user) {
      res.status(401)
      return next(new Error('Not authorized'))
    }

    res.status(200).json({
      success: true,
      user: formatUserResponse(req.user)
    })
  } catch (error) {
    next(error)
  }
}
