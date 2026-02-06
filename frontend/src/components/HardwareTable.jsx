import React from 'react'
import { Link } from 'react-router-dom'


export default function HardwareTable({ items = [], onDelete }){
return (
<div className="overflow-x-auto bg-white rounded shadow">
<table className="min-w-full table-auto">
<thead className="bg-gray-100">
<tr>
<th className="px-4 py-3 text-left">Name</th>
<th className="px-4 py-3 text-left">Serial</th>
<th className="px-4 py-3 text-left">Category</th>
<th className="px-4 py-3 text-left">Status</th>
<th className="px-4 py-3 text-left">Location</th>
<th className="px-4 py-3 text-left">Actions</th>
</tr>
</thead>
<tbody>
{items.map(h => (
<tr key={h.id} className="odd:bg-white even:bg-gray-50">
<td className="px-4 py-2">{h.name}</td>
<td className="px-4 py-2">{h.serial_number}</td>
<td className="px-4 py-2">{h.category}</td>
<td className="px-4 py-2"><span className="px-2 py-1 rounded text-sm bg-green-100 text-green-800">{h.status}</span></td>
<td className="px-4 py-2">{h.location}</td>
<td className="px-4 py-2">
<Link to={`/hardware/edit/${h.id}`} className="text-sm mr-2 underline">Edit</Link>
<button onClick={() => onDelete(h.id)} className="text-sm text-red-600">Delete</button>
</td>
</tr>
))}
</tbody>
</table>
</div>
)
}