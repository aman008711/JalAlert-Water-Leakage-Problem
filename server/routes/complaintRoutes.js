import express from 'express'
import {
  createComplaint,
  getMyComplaints,
  getComplaintById
} from '../controllers/complaintController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'
import { uploadSingleImage } from '../middleware/uploadMiddleware.js'

const router = express.Router()

router.use(protect)

router.post('/', authorize('citizen'), uploadSingleImage('image'), createComplaint)
router.get('/my', authorize('citizen'), getMyComplaints)
router.get('/:id', getComplaintById)

export default router
