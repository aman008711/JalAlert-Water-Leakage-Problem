export const LEAKAGE_CATEGORIES = [
  'Main Pipeline Burst',
  'Street Supply Leakage',
  'Public Tap Overflow',
  'Valve Chamber Leakage',
  'Low Pressure & Contamination',
  'Water Meter Joint Leak',
  'Canal / Distribution Breach'
]

export const COMPLAINT_STATUSES = [
  'Pending',
  'Approved',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected'
]

export const getDashboardPathByRole = (role) => {
  if (role === 'municipal_admin') return '/municipal-admin/dashboard'
  if (role === 'admin') return '/admin/dashboard'
  return '/citizen/dashboard'
}

export const formatDate = (isoString) => {
  if (!isoString) return '—'
  try {
    return new Date(isoString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    })
  } catch {
    return isoString
  }
}

export const formatDateTime = (isoString) => {
  if (!isoString) return '—'
  try {
    return new Date(isoString).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return isoString
  }
}

export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  return error?.response?.data?.message || error?.message || fallback
}
