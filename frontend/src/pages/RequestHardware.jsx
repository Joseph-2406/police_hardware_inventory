import React, { useState, useEffect, useContext } from 'react'
import { getHardware, createRequest } from '../api/hardwareApi'
import { useNavigate } from 'react-router-dom'
import AuthContext from '../context/AuthContext'

export default function RequestHardware() {
  const { user } = useContext(AuthContext)
  const [hardware, setHardware] = useState([])
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    hardware: '',
    quantity_requested: 1,
    reason: ''
  })

  useEffect(() => {
    fetchHardware()
  }, [])

  const fetchHardware = () => {
    getHardware().then(res => {
      setHardware(res.data.filter(item => item.available_quantity > 0))
    }).catch(() => {
      alert('Failed to load hardware items.')
    })
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' })
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.hardware) newErrors.hardware = 'Please select a hardware item'
    if (!formData.quantity_requested || formData.quantity_requested < 1) newErrors.quantity_requested = 'Quantity must be at least 1'
    if (!formData.reason.trim()) newErrors.reason = 'Reason is required'
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateForm()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)
    try {
      await createRequest(formData)
      alert('Hardware request submitted successfully!')
      navigate('/requests')
    } catch (error) {
      console.error('Error creating request:', error)
      setErrors({ submit: 'Failed to submit request. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Request Hardware</h2>
          <p className="text-gray-600 mt-1">Submit a request for hardware items</p>
        </div>
        <button
          onClick={() => navigate('/requests')}
          className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <i className="fas fa-arrow-left mr-2"></i>Back to Requests
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <i className="fas fa-exclamation-circle mr-2"></i>{errors.submit}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Hardware Item <span className="text-red-500">*</span>
              </label>
              <select
                name="hardware"
                value={formData.hardware}
                onChange={handleChange}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                  errors.hardware ? 'border-red-300' : 'border-gray-300'
                }`}
                required
              >
                <option value="">Select a hardware item</option>
                {hardware.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name} - {item.category} (Available: {item.available_quantity})
                  </option>
                ))}
              </select>
              {errors.hardware && <p className="mt-1 text-sm text-red-600">{errors.hardware}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Quantity Requested <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="quantity_requested"
                value={formData.quantity_requested}
                onChange={handleChange}
                min="1"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                  errors.quantity_requested ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="1"
                required
              />
              {errors.quantity_requested && <p className="mt-1 text-sm text-red-600">{errors.quantity_requested}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Reason <span className="text-red-500">*</span>
              </label>
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                rows={4}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-none ${
                  errors.reason ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Please provide a reason for this request..."
                required
              />
              {errors.reason && <p className="mt-1 text-sm text-red-600">{errors.reason}</p>}
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={() => navigate('/requests')}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>Submitting Request...
                </>
              ) : (
                <>
                  <i className="fas fa-paper-plane mr-2"></i>Submit Request
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
