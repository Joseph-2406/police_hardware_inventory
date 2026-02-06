import React, { useEffect, useState } from 'react'
import { getHardware } from '../api/hardwareApi'

export default function Dashboard(){
const [stats, setStats] = useState({ total:0, available:0, in_use:0, maintenance:0, retired:0 })
const [recentItems, setRecentItems] = useState([])
const [loading, setLoading] = useState(true)

useEffect(()=>{
getHardware().then(res=>{
const items = res.data
const s = { total: items.length, available:0, in_use:0, maintenance:0, retired:0 }
items.forEach(it=>{
if(it.status === 'available') s.available++
else if(it.status === 'in_use') s.in_use++
else if(it.status === 'under_maintenance') s.maintenance++
else if(it.status === 'retired') s.retired++
})
setStats(s)
// Sort by purchase date (most recent first) and take first 5
const sorted = items.sort((a,b) => new Date(b.purchase_date) - new Date(a.purchase_date))
setRecentItems(sorted.slice(0, 5))
setLoading(false)
}).catch(()=>{setLoading(false)})
}, [])

const getStatusColor = (status) => {
switch(status) {
case 'available': return 'bg-green-100 text-green-800'
case 'in_use': return 'bg-blue-100 text-blue-800'
case 'under_maintenance': return 'bg-yellow-100 text-yellow-800'
case 'retired': return 'bg-gray-100 text-gray-800'
default: return 'bg-gray-100 text-gray-800'
}
}

if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>

return (
<div className="space-y-8">
<div className="flex items-center justify-between">
<h2 className="text-3xl font-bold text-gray-900">Dashboard Overview</h2>
<p className="text-gray-600">Welcome to your inventory management system</p>
</div>

{/* Stats Cards */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
<div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-xl shadow-lg text-white">
<div className="flex items-center justify-between">
<div>
<h3 className="text-lg font-semibold opacity-90">Total Items</h3>
<p className="text-3xl font-bold">{stats.total}</p>
</div>
<i className="fas fa-boxes text-3xl opacity-75"></i>
</div>
</div>

<div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl shadow-lg text-white">
<div className="flex items-center justify-between">
<div>
<h3 className="text-lg font-semibold opacity-90">Available</h3>
<p className="text-3xl font-bold">{stats.available}</p>
</div>
<i className="fas fa-check-circle text-3xl opacity-75"></i>
</div>
</div>

<div className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 rounded-xl shadow-lg text-white">
<div className="flex items-center justify-between">
<div>
<h3 className="text-lg font-semibold opacity-90">In Use</h3>
<p className="text-3xl font-bold">{stats.in_use}</p>
</div>
<i className="fas fa-cogs text-3xl opacity-75"></i>
</div>
</div>

<div className="bg-gradient-to-br from-yellow-500 to-yellow-600 p-6 rounded-xl shadow-lg text-white">
<div className="flex items-center justify-between">
<div>
<h3 className="text-lg font-semibold opacity-90">Maintenance</h3>
<p className="text-3xl font-bold">{stats.maintenance}</p>
</div>
<i className="fas fa-tools text-3xl opacity-75"></i>
</div>
</div>

<div className="bg-gradient-to-br from-gray-500 to-gray-600 p-6 rounded-xl shadow-lg text-white">
<div className="flex items-center justify-between">
<div>
<h3 className="text-lg font-semibold opacity-90">Retired</h3>
<p className="text-3xl font-bold">{stats.retired}</p>
</div>
<i className="fas fa-archive text-3xl opacity-75"></i>
</div>
</div>
</div>

{/* Recent Hardware */}
<div className="bg-white rounded-xl shadow-lg p-6">
<div className="flex items-center justify-between mb-6">
<h3 className="text-xl font-bold text-gray-900">Recent Hardware</h3>
<a href="/hardware" className="text-blue-600 hover:text-blue-800 font-medium">View All →</a>
</div>

{recentItems.length > 0 ? (
<div className="space-y-4">
{recentItems.map(item => (
<div key={item.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
<div className="flex items-center gap-4">
<div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
<i className="fas fa-laptop text-blue-600 text-lg"></i>
</div>
<div>
<h4 className="font-semibold text-gray-900">{item.name}</h4>
<p className="text-sm text-gray-600">{item.category} • {item.serial_number}</p>
</div>
</div>
<div className="flex items-center gap-3">
<span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
{item.status.replace('_', ' ').toUpperCase()}
</span>
<span className="text-sm text-gray-500">{item.location}</span>
</div>
</div>
))}
</div>
) : (
<div className="text-center py-12">
<i className="fas fa-box-open text-4xl text-gray-300 mb-4"></i>
<p className="text-gray-500">No hardware items found</p>
<p className="text-sm text-gray-400">Add your first item to get started</p>
</div>
)}
</div>
</div>
)
}
