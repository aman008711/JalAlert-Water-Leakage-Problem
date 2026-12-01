import path from 'path'
import { fileURLToPath } from 'url'
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import complaintRoutes from './routes/complaintRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import municipalAdminRoutes from './routes/municipalAdminRoutes.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'

// Load environment variables
dotenv.config()

// Connect to MongoDB Database
connectDB()

const app = express()
const PORT = process.env.PORT || 5000

// ES Module dirname resolution
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Configure CORS for React frontend
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173'
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
)

// Parse JSON and URL-encoded bodies
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'JalAlert API is running'
  })
})

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/complaints', complaintRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/municipal-admin', municipalAdminRoutes)

// Centralized error handling middleware
app.use(notFound)
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`JalAlert server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`)
})

export default app
