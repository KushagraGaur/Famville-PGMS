import React, { useState, useEffect } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { tenantAPI } from '../services/api';

const TenantDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await tenantAPI.getProfile();
      setProfile(response.data);
      
      // Redirect to onboarding if not completed
      if (!response.data.onboardingCompleted) {
        navigate('/tenant/onboarding');
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-blue-900 text-white">
        <div className="p-6">
          <h1 className="text-2xl font-bold">Famville PG</h1>
          <p className="text-blue-200">Tenant Dashboard</p>
        </div>
        
        <nav className="mt-6">
          <Link to="/tenant" className="block py-3 px-6 hover:bg-blue-800">
            Dashboard
          </Link>
          <Link to="/tenant/tickets" className="block py-3 px-6 hover:bg-blue-800">
            My Tickets
          </Link>
          <Link to="/tenant/tickets/new" className="block py-3 px-6 hover:bg-blue-800">
            Raise Ticket
          </Link>
          <Link to="/tenant/slots" className="block py-3 px-6 hover:bg-blue-800">
            Washing Machine
          </Link>
          <Link to="/tenant/profile" className="block py-3 px-6 hover:bg-blue-800">
            My Profile
          </Link>
        </nav>

        <div className="absolute bottom-0 w-64 p-6">
          <div className="flex items-center">
            <div className="ml-3">
              <p className="text-sm font-medium">{profile?.fullName}</p>
              <p className="text-xs text-blue-200">Room {profile?.roomNumber}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-4 w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded"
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

export default TenantDashboard;