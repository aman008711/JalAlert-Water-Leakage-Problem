import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// Verify JWT and attach authenticated user to request
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401)
      return next(new Error('Not authorized, no token provided'))
    }

    const token = authHeader.split(' ')[1]
    if (!token) {
      res.status(401)
      return next(new Error('Not authorized, token is missing'))
    }

    const secret = process.env.JWT_SECRET
    if (!secret) {
      res.status(500)
      return next(new Error('Server authentication configuration error'))
    }

    const decoded = jwt.verify(token, secret)
    const user = await User.findById(decoded.id)

    if (!user) {
      res.status(401)
      return next(new Error('Not authorized, user no longer exists'))
    }

    if (user.isActive === false) {
      res.status(403)
      return next(new Error('Account is deactivated. Please contact Municipal Administrator'))
    }

    req.user = user
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      res.status(401)
      return next(new Error('Not authorized, invalid or expired token'))
    }
    next(error)
  }
}

// Restrict access to specified roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403)
      return next(
        new Error('Access denied: you do not have permission to perform this action')
      )
    }
    next()
  }
}
