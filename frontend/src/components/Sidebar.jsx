import React, { useEffect, useState, useContext } from 'react'
import { NavLink } from 'react-router-dom'
import { getHardware } from '../api/hardwareApi'
import AuthContext from '../context/AuthContext'

export default function Sidebar(){
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({ total: 0, available: 0 })

  const items = [
    { to: '/dashboard', label: 'Dashboard', icon: 'fas fa-tachometer-alt', roles: ['administrator'] },
    { to: '/hardware', label: 'Inventory List', icon: 'fas fa-boxes', roles: ['administrator', 'officer'] },
    { to: '/hardware/add', label: 'Add Hardware', icon: 'fas fa-plus-circle', roles: ['administrator'] },
    { to: '/requests', label: 'Requests', icon: 'fas fa-clipboard-list', roles: ['administrator', 'officer'] },
    { to: '/requests/new', label: 'New Request', icon: 'fas fa-plus', roles: ['officer'] },
  ].filter(item => item.roles.includes(user?.role));

  useEffect(() => {
    getHardware().then(res => {
      const items = res.data
      const s = { total: items.length, available: 0 }
      items.forEach(it => {
        if (it.status === 'available') s.available++
      })
      setStats(s)
    }).catch(() => {})
  }, [])

  return (
    <aside className="w-64 bg-gradient-to-b from-blue-800 to-blue-900 text-white flex-shrink-0 min-h-screen shadow-xl">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center">
            <span className="text-blue-600 font-bold text-xl">IMS</span>
          </div>
          <div>
            <h2 className="text-lg font-bold">Inventory</h2>
            <p className="text-blue-200 text-sm">Management System</p>
          </div>
        </div>
        <nav className="space-y-2">
          {items.map(i => (
            <NavLink key={i.to} to={i.to} className={({isActive}) => `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive ? 'bg-blue-600 shadow-lg' : 'hover:bg-blue-700/50'}`}>
              <i className={`${i.icon} w-5`}></i>
              <span className="font-medium">{i.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="mt-12 p-4 bg-blue-700/30 rounded-lg">
          <h3 className="font-semibold mb-2">Quick Stats</h3>
          <div className="space-y-1 text-sm text-blue-200">
            <div className="flex justify-between">
              <span>Total Items:</span>
              <span className="font-semibold">{stats.total}</span>
            </div>
            <div className="flex justify-between">
              <span>Available:</span>
              <span className="font-semibold">{stats.available}</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
