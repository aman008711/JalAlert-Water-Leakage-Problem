import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { NotificationProvider } from './context/NotificationContext'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/Layout'
import { ProtectedRoute, GuestRoute } from './components/ProtectedRoute'

// Pages
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import CitizenDashboard from './pages/CitizenDashboard'
import ReportLeakage from './pages/ReportLeakage'
import MyComplaints from './pages/MyComplaints'
import AdminDashboard from './pages/AdminDashboard'
import AdminComplaintManagement from './pages/AdminComplaintManagement'
import MunicipalAdminSetup from './pages/MunicipalAdminSetup'
import MunicipalAdminDashboard from './pages/MunicipalAdminDashboard'

export default function App() {
  return (
    <NotificationProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              {/* Public Landing Page */}
              <Route index element={<Home />} />

              {/* Guest-Only Auth Routes */}
              <Route element={<GuestRoute />}>
                <Route path="login" element={<Login portal="citizen" />} />
                <Route path="admin/login" element={<Login portal="admin" />} />
                <Route path="municipal-admin/login" element={<Login portal="municipal_admin" />} />
                <Route path="municipal-admin/setup" element={<MunicipalAdminSetup />} />
                <Route path="register" element={<Register />} />
              </Route>

              {/* Citizen Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['citizen']} />}>
                <Route path="citizen/dashboard" element={<CitizenDashboard />} />
                <Route path="report" element={<ReportLeakage />} />
                <Route path="my-complaints" element={<MyComplaints />} />
                <Route
                  path="citizen-dashboard"
                  element={<Navigate to="/citizen/dashboard" replace />}
                />
              </Route>

              {/* Admin Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="admin/dashboard" element={<AdminDashboard />} />
                <Route path="admin/complaints" element={<AdminComplaintManagement />} />
                <Route
                  path="admin-dashboard"
                  element={<Navigate to="/admin/dashboard" replace />}
                />
                <Route
                  path="admin-management"
                  element={<Navigate to="/admin/complaints" replace />}
                />
              </Route>

              {/* Municipal Administrator Protected Routes */}
              <Route element={<ProtectedRoute allowedRoles={['municipal_admin']} />}>
                <Route path="municipal-admin/dashboard" element={<MunicipalAdminDashboard />} />
              </Route>

              {/* Catch-all redirect to Home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </NotificationProvider>
  )
}
