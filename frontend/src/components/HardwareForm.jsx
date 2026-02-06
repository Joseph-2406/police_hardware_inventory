import React, { useState, useEffect } from 'react'


export default function HardwareForm({ initial = {}, onSubmit }){
const [form, setForm] = useState({
name: '', serial_number: '', category: '', purchase_date: '', status: 'available', assigned_to: '', location: '', remarks: ''
})


useEffect(()=>{ if(initial && initial.id) setForm({...form, ...initial}) }, [])


const change = e => setForm(prev => ({...prev, [e.target.name]: e.target.value}))


const submit = e => { e.preventDefault(); onSubmit(form) }


return (
<form onSubmit={submit} className="bg-white p-6 rounded shadow space-y-4">
<div className="grid grid-cols-2 gap-4">
<input name="name" value={form.name} onChange={change} placeholder="Name" className="p-2 border rounded" required />
<input name="serial_number" value={form.serial_number} onChange={change} placeholder="Serial Number" className="p-2 border rounded" required />
<input name="category" value={form.category} onChange={change} placeholder="Category" className="p-2 border rounded" />
<input type="date" name="purchase_date" value={form.purchase_date} onChange={change} className="p-2 border rounded" />
<select name="status" value={form.status} onChange={change} className="p-2 border rounded">
<option value="available">Available</option>
<option value="in_use">In Use</option>
<option value="under_maintenance">Under Maintenance</option>
<option value="retired">Retired</option>
</select>
<input name="location" value={form.location} onChange={change} placeholder="Location" className="p-2 border rounded" />
</div>
<textarea name="remarks" value={form.remarks} onChange={change} placeholder="Remarks" className="w-full p-2 border rounded" />
<div className="flex gap-3">
<button className="bg-blue-600 text-white px-4 py-2 rounded">Save</button>
<button type="button" onClick={() => window.history.back()} className="px-4 py-2 border rounded">Cancel</button>
</div>
</form>
)
}