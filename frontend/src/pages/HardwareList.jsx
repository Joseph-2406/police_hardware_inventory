import React, { useEffect, useState, useContext } from 'react'
import { getHardware, deleteHardware } from '../api/hardwareApi'
import { Link } from 'react-router-dom'
import AuthContext from '../context/AuthContext'

export default function HardwareList() {
  const { user } = useContext(AuthContext);
  const [hardware, setHardware] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    fetchHardware()
  }, [])

  const fetchHardware = () => {
    getHardware().then(res => {
      setHardware(res.data)
      setLoading(false)
    }).catch(() => {
      setLoading(false)
    })
  }

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
      deleteHardware(id).then(() => {
        fetchHardware()
        alert('Hardware item deleted successfully!')
      }).catch(() => {
        alert('Failed to delete hardware item. Please try again.')
      })
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'available': return 'bg-green-100 text-green-800'
      case 'in_use': return 'bg-blue-100 text-blue-800'
      case 'under_maintenance': return 'bg-yellow-100 text-yellow-800'
      case 'retired': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredHardware = hardware.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.serial_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = !statusFilter || item.status === statusFilter
    return matchesSearch && matchesStatus
  })

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Hardware Inventory</h2>
          <p className="text-gray-600">Manage your hardware assets</p>
        </div>
        {user?.role === 'administrator' && (
          <Link to="/hardware/add" className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg">
            <i className="fas fa-plus mr-2"></i>Add Hardware
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl shadow-lg">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by name, serial number, or category..."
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
              <option value="available">Available</option>
              <option value="in_use">In Use</option>
              <option value="under_maintenance">Under Maintenance</option>
              <option value="retired">Retired</option>
            </select>
          </div>
        </div>
      </div>

      {/* Hardware List */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {filteredHardware.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Hardware</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Details</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Stock Breakdown</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredHardware.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                          <i className="fas fa-laptop text-blue-600"></i>
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{item.name}</div>
                          <div className="text-sm text-gray-500">{item.category}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{item.serial_number}</div>
                      <div className="text-sm text-gray-500">{item.purchase_date}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <div className="flex flex-col space-y-1">
                          <span className="text-green-600">Available: {item.available_quantity}</span>
                          <span className="text-blue-600">In Use: {item.in_use_quantity}</span>
                          <span className="text-yellow-600">Maintenance: {item.under_maintenance_quantity}</span>
                          <span className="text-gray-600">Retired: {item.retired_quantity}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                        {item.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{item.location}</td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        {user?.role === 'administrator' && (
                          <>
                            <Link to={`/hardware/edit/${item.id}`} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-lg hover:bg-blue-200 transition-colors">
                              <i className="fas fa-edit mr-1"></i>Edit
                            </Link>
                            <button onClick={() => handleDelete(item.id)} className="bg-red-100 text-red-700 px-3 py-1 rounded-lg hover:bg-red-200 transition-colors">
                              <i className="fas fa-trash mr-1"></i>Delete
                            </button>
                          </>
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
            <i className="fas fa-box-open text-6xl text-gray-300 mb-4"></i>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hardware found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your search or filter criteria</p>
            {user?.role === 'administrator' && (
              <Link to="/hardware/add" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                Add Your First Item
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
