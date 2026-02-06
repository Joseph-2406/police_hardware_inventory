import React, { useContext } from 'react'
import AuthContext from '../context/AuthContext'

export default function Navbar(){
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="bg-gradient-to-r from-blue-600 to-blue-800 shadow-lg px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
            <span className="text-blue-600 font-bold text-lg">IMS</span>
          </div>
          <h1 className="text-xl font-bold text-white">Inventory Management System</h1>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button className="bg-white/10 hover:bg-white/20 text-white text-sm px-4 py-2 rounded-lg transition-colors">
          <i className="fas fa-bell mr-2"></i>Notifications
        </button>
        <div className="flex items-center gap-3 bg-white/10 rounded-lg px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center">
            <span className="text-blue-600 font-semibold">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
          <div className="text-white">
            <div className="text-sm font-medium capitalize">{user?.role || 'User'}</div>
            <div className="text-xs opacity-75">{user?.email || ''}</div>
          </div>
        </div>
        <button
          onClick={logout}
          className="bg-red-500 hover:bg-red-600 text-white text-sm px-4 py-2 rounded-lg transition-colors"
        >
          <i className="fas fa-sign-out-alt mr-2"></i>Logout
        </button>
      </div>
    </header>
  )
}
