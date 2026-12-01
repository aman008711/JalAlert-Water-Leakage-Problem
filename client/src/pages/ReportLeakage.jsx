import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Droplets,
  Upload,
  Camera,
  MapPin,
  CheckCircle2,
  X,
  Send,
  Info
} from 'lucide-react'
import { LEAKAGE_CATEGORIES, getApiErrorMessage } from '../utils/constants'
import { complaintAPI } from '../services/api'
import { useNotification } from '../context/NotificationContext'

export default function ReportLeakage() {
  const navigate = useNavigate()
  const { notifySuccess, notifyError } = useNotification()

  const [formData, setFormData] = useState({
    title: '',
    category: LEAKAGE_CATEGORIES[0],
    description: '',
    address: '',
    city: ''
  })

  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [createdComplaint, setCreatedComplaint] = useState(null)

  const handleInputChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      notifyError('Image file size must not exceed 5 MB.')
      return
    }

    setImageFile(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreview(reader.result)
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setImagePreview(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const payload = new FormData()
      payload.append('title', formData.title.trim())
      payload.append('category', formData.category)
      payload.append('description', formData.description.trim())
      payload.append('address', formData.address.trim())
      payload.append('city', formData.city.trim())

      if (imageFile) {
        payload.append('image', imageFile)
      }

      const { data } = await complaintAPI.create(payload)
      setCreatedComplaint(data.complaint)
      notifySuccess(data?.message || 'Complaint submitted successfully!')

      setTimeout(() => {
        navigate('/my-complaints')
      }, 1500)
    } catch (error) {
      const message = getApiErrorMessage(error, 'Failed to submit complaint.')
      setErrorMessage(message)
      notifyError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-blue-900/5 overflow-hidden">
        {/* Form Header */}
        <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-sky-900 text-white p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-xl bg-sky-400 text-blue-950 flex items-center justify-center font-bold">
              <Droplets className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-sky-200">
              Civic Incident Report
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Report Water Leakage
          </h1>
          <p className="text-xs sm:text-sm text-sky-100 mt-1 max-w-xl">
            Provide accurate location details and upload a photograph so municipal repair squads can respond promptly.
          </p>
        </div>

        {/* Success State */}
        {createdComplaint ? (
          <div className="p-8 sm:p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              Complaint Registered Successfully!
            </h2>
            <div className="inline-block px-4 py-2 bg-blue-50 border border-blue-200 rounded-xl font-mono text-sm font-bold text-blue-800">
              Complaint Reference ID: {createdComplaint.complaintId}
            </div>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Your report has been saved and queued for inspection. Redirecting to My Complaints...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                {errorMessage}
              </div>
            )}

            {/* Title & Category */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <Info className="w-4 h-4 text-blue-600" /> Basic Incident Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Complaint Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    minLength={5}
                    placeholder="e.g. Pipeline burst near Metro Gate 2"
                    className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Leakage Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 bg-white"
                  >
                    {LEAKAGE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Description of the Leakage <span className="text-rose-500">*</span>
                </label>
                <textarea
                  name="description"
                  rows={3}
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  minLength={10}
                  placeholder="Describe the intensity of the water leak, how long it has been occurring, and any disruption caused..."
                  className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 leading-relaxed"
                ></textarea>
              </div>
            </div>

            {/* Location Details */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <MapPin className="w-4 h-4 text-blue-600" /> Location Details
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Street Address & Landmark <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. Near Pillar No. 120, Ring Road"
                    className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    City / Locality <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. Rohini, Delhi"
                    className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Photograph Upload */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <Camera className="w-4 h-4 text-blue-600" /> Photograph Upload (Optional)
              </h3>

              {imagePreview ? (
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-2 max-w-md">
                  <img
                    src={imagePreview}
                    alt="Uploaded leak preview"
                    className="w-full h-48 object-cover rounded-xl"
                  />
                  <div className="flex items-center justify-between mt-2 px-2">
                    <span className="text-xs font-medium text-slate-600 truncate max-w-xs">
                      {imageFile?.name}
                    </span>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-800 font-bold"
                    >
                      <X className="w-4 h-4" /> Remove
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl cursor-pointer bg-slate-50/50 hover:bg-blue-50/20 transition group">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-2 group-hover:scale-110 transition">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-slate-700">
                    Click to browse photograph of the water leak
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Supports JPG, PNG, WEBP, GIF (Max 5 MB)
                  </p>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Submit Action */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-slate-500">
                Your complaint will be assigned a unique tracking ID immediately upon submission.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm shadow-md shadow-blue-600/30 transition disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                    <span>Submitting Report...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Complaint</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
