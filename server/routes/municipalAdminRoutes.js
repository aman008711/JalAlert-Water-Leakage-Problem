import express from 'express'
import {
  getSetupStatus,
  setupInitialMunicipalAdmin,
  loginMunicipalAdmin,
  getMunicipalDashboard,
  getManagedAdmins,
  createManagedAdmin,
  toggleManagedAdminStatus,
  deleteManagedAdmin,
  getMunicipalAllComplaints,
  getMunicipalComplaintById
} from '../controllers/municipalAdminController.js'
import { protect, authorize } from '../middleware/authMiddleware.js'

const router = express.Router()

// Public setup & role-verified login endpoints
router.get('/setup-status', getSetupStatus)
router.post('/setup', setupInitialMunicipalAdmin)
router.post('/login', loginMunicipalAdmin)

// Protected endpoints strictly restricted to municipal_admin role
router.use(protect, authorize('municipal_admin'))

router.get('/dashboard', getMunicipalDashboard)
router.get('/admins', getManagedAdmins)
router.post('/admins', createManagedAdmin)
router.patch('/admins/:id/status', toggleManagedAdminStatus)
router.delete('/admins/:id', deleteManagedAdmin)
router.get('/complaints', getMunicipalAllComplaints)
router.get('/complaints/:id', getMunicipalComplaintById)

export default router
