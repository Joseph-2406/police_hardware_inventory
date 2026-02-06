import React, { useEffect, useState, useContext } from 'react'
import { getRequests, approveRequest, rejectRequest, fulfillRequest } from '../api/hardwareApi'
import { Link } from 'react-router-dom'
import AuthContext from '../context/AuthContext'

export default function RequestsList() {
  const { user } = useContext(AuthContext)
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = () => {
    getRequests().then(res => {
      setRequests(res.data)
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })
  }

  const handleApprove = async (id) => {
    if (window.confirm('Are you sure you want to approve this request?')) {
      try {
        await approveRequest(id)
        fetchRequests()
        alert('Request approved successfully!')
      } catch (error) {
        alert('Failed to approve request.')
      }
    }
  }

  const handleReject = async (id) => {
    if (window.confirm('Are you sure you want to reject this request?')) {
      try {
        await rejectRequest(id)
        fetchRequests()
        alert('Request rejected successfully!')
      } catch (error) {
        alert('Failed to reject request.')
      }
    }
  }

  const handleFulfill = async (id) => {
    if (window.confirm('Are you sure you want to mark this request as fulfilled?')) {
      try {
        await fulfillRequest(id)
        fetchRequests()
        alert('Request fulfilled successfully!')
      } catch (error) {
        alert('Failed to fulfill request.')
      }
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'approved': return 'bg-green-100 text-green-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      case 'fulfilled': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.hardware_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.requested_by_name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = !statusFilter || request.status === statusFilter
    return matchesSearch && matchesStatus
  })

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Hardware Requests</h2>
          <p className="text-gray-600">Manage hardware requests</p>
        </div>
        {user?.role === 'officer' && (
          <Link to="/requests/new" className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg">
            <i className="fas fa-plus mr-2"></i>New Request
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by hardware or requester..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="sm:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="fulfilled">Fulfilled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Requests List */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {filteredRequests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Hardware</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Requester</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Details</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredRequests.map(request => (
                  <tr key={request.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                          <i className="fas fa-laptop text-blue-600"></i>
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{request.hardware_name}</div>
                          <div className="text-sm text-gray-500">Qty: {request.quantity_requested}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{request.requested_by_name}</div>
                      <div className="text-sm text-gray-500">{request.requested_date}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate" title={request.reason}>
                        {request.reason}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                        {request.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        {user?.role === 'administrator' && request.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(request.id)}
                              className="bg-green-100 text-green-700 px-3 py-1 rounded-lg hover:bg-green-200 transition-colors"
                            >
                              <i className="fas fa-check mr-1"></i>Approve
                            </button>
                            <button
                              onClick={() => handleReject(request.id)}
                              className="bg-red-100 text-red-700 px-3 py-1 rounded-lg hover:bg-red-200 transition-colors"
                            >
                              <i className="fas fa-times mr-1"></i>Reject
                            </button>
                          </>
                        )}
                        {user?.role === 'administrator' && request.status === 'approved' && (
                          <button
                            onClick={() => handleFulfill(request.id)}
                            className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg hover:bg-blue-200 transition-colors"
                          >
                            <i className="fas fa-check-circle mr-1"></i>Fulfill
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16">
            <i className="fas fa-clipboard-list text-6xl text-gray-300 mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No requests found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your search or filter criteria</p>
            {user?.role === 'officer' && (
              <Link to="/requests/new" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                Create Your First Request
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
