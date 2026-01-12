import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 text-white">
        <div className="p-6">
          <h1 className="text-2xl font-bold">Famville Admin</h1>
          <p className="text-gray-400">Owner Dashboard</p>
        </div>
        
        <nav className="mt-6">
          <Link to="/admin" className="block py-3 px-6 hover:bg-gray-700">
            Dashboard
          </Link>
          <Link to="/admin/tenants" className="block py-3 px-6 hover:bg-gray-700">
            Tenants
          </Link>
          <Link to="/admin/tickets" className="block py-3 px-6 hover:bg-gray-700">
            Tickets
          </Link>
          <Link to="/admin/slots" className="block py-3 px-6 hover:bg-gray-700">
            Washing Machine
          </Link>
          <Link to="/admin/reports" className="block py-3 px-6 hover:bg-gray-700">
            Reports
          </Link>
        </nav>

        <div className="absolute bottom-0 w-64 p-6">
          <button
            onClick={handleLogout}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;