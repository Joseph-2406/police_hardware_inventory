import React, { useContext } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AuthContext from './context/AuthContext'
import RoleSelection from './pages/RoleSelection'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Dashboard from './pages/Dashboard'
import HardwareList from './pages/HardwareList'
import AddHardware from './pages/AddHardware'
import EditHardware from './pages/EditHardware'
import RequestHardware from './pages/RequestHardware'
import RequestsList from './pages/RequestsList'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'

function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/hardware" replace />;
  }

  return children;
}

export default function App(){
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>;
  }

  return (
    <div className="min-h-screen flex">
      {user && <Sidebar />}
      <div className="flex-1 flex flex-col">
        {user && <Navbar />}
        <main className="p-6">
          <Routes>
            <Route path="/" element={user ? <Navigate to="/hardware" replace /> : <RoleSelection />} />
            <Route path="/login/:role" element={user ? <Navigate to="/hardware" replace /> : <Login />} />
            <Route path="/signup/:role" element={user ? <Navigate to="/hardware" replace /> : <SignUp />} />
            <Route path="/dashboard" element={
              <ProtectedRoute allowedRoles={['administrator']}>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/hardware" element={
              <ProtectedRoute>
                <HardwareList />
              </ProtectedRoute>
            } />
            <Route path="/hardware/add" element={
              <ProtectedRoute allowedRoles={['administrator']}>
                <AddHardware />
              </ProtectedRoute>
            } />
            <Route path="/hardware/edit/:id" element={
              <ProtectedRoute allowedRoles={['administrator']}>
                <EditHardware />
              </ProtectedRoute>
            } />
            <Route path="/requests" element={
              <ProtectedRoute>
                <RequestsList />
              </ProtectedRoute>
            } />
            <Route path="/requests/new" element={
              <ProtectedRoute allowedRoles={['officer']}>
                <RequestHardware />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
      </div>
    </div>
  )
}
