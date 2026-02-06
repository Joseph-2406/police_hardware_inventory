import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function RoleSelection() {
  const [selectedRole, setSelectedRole] = useState('');
  const navigate = useNavigate();

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    navigate(`/login/${role}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">Inventory Management</h2>
          <p className="text-gray-600">Select your role to continue</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          <div className="space-y-4">
            <button
              onClick={() => handleRoleSelect('administrator')}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-6 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg transform hover:scale-105"
            >
              <div className="text-left">
                <h3 className="text-xl font-semibold">Administrator</h3>
                <p className="text-blue-100 text-sm">Full access to manage inventory</p>
              </div>
            </button>

            <button
              onClick={() => handleRoleSelect('officer')}
              className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-4 px-6 rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-200 shadow-lg transform hover:scale-105"
            >
              <div className="text-left">
                <h3 className="text-xl font-semibold">Officer</h3>
                <p className="text-green-100 text-sm">View available inventory only</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
