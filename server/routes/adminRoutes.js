import express from 'express'
import {
  getAllComplaints,
  updateComplaintStatus,
  addComplaintInternalNote,
  assignWorker,
  getAdminDashboard
} from '../controllers/adminController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { uploadSingleImage } from '../middleware/uploadMiddleware.js'

const router = express.Router()

// Strictly restricted to operational admin role; no user/account modification allowed
router.use(protect, authorize('admin'))

router.get('/dashboard', getAdminDashboard)
router.get('/complaints', getAllComplaints)
router.put(
  '/complaints/:id/status',
  uploadSingleImage('resolutionImage'),
  updateComplaintStatus
)
router.post('/complaints/:id/notes', addComplaintInternalNote)
router.put('/complaints/:id/assign', assignWorker)

export default router
