import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const TenantHome = () => {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    openTickets: 0,
    completedTickets: 0,
    upcomingSlots: 0
  });

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
    
    // Mock stats - in real app, fetch from API
    setStats({
      openTickets: 2,
      completedTickets: 5,
      upcomingSlots: 1
    });
  }, []);

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user.email?.split('@')[0]}!
        </h1>
        <p className="text-gray-600 mt-2">Here's what's happening in your PG today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Stats Cards */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
              <span className="text-blue-600 text-2xl">📋</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Open Tickets</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.openTickets}</p>
            </div>
          </div>
          <div className="mt-4">
            <Link 
              to="/tenant/tickets"
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              View all tickets →
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
              <span className="text-green-600 text-2xl">✅</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed Tickets</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.completedTickets}</p>
            </div>
          </div>
          <div className="mt-4">
            <Link 
              to="/tenant/tickets"
              className="text-green-600 hover:text-green-800 text-sm font-medium"
            >
              View history →
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
              <span className="text-purple-600 text-2xl">🧺</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Upcoming Slots</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.upcomingSlots}</p>
            </div>
          </div>
          <div className="mt-4">
            <Link 
              to="/tenant/slots"
              className="text-purple-600 hover:text-purple-800 text-sm font-medium"
            >
              Book washing machine →
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/tenant/tickets/new"
            className="bg-blue-50 hover:bg-blue-100 rounded-lg p-4 text-center transition-colors"
          >
            <div className="text-blue-600 text-3xl mb-2">🛠️</div>
            <h3 className="font-medium text-gray-900">Raise Ticket</h3>
            <p className="text-sm text-gray-600 mt-1">Report an issue</p>
          </Link>

          <Link
            to="/tenant/slots"
            className="bg-purple-50 hover:bg-purple-100 rounded-lg p-4 text-center transition-colors"
          >
            <div className="text-purple-600 text-3xl mb-2">🧺</div>
            <h3 className="font-medium text-gray-900">Book Washing</h3>
            <p className="text-sm text-gray-600 mt-1">Reserve machine slot</p>
          </Link>

          <Link
            to="/tenant/profile"
            className="bg-green-50 hover:bg-green-100 rounded-lg p-4 text-center transition-colors"
          >
            <div className="text-green-600 text-3xl mb-2">👤</div>
            <h3 className="font-medium text-gray-900">My Profile</h3>
            <p className="text-sm text-gray-600 mt-1">View & update info</p>
          </Link>

          <Link
            to="/tenant/tickets"
            className="bg-yellow-50 hover:bg-yellow-100 rounded-lg p-4 text-center transition-colors"
          >
            <div className="text-yellow-600 text-3xl mb-2">📋</div>
            <h3 className="font-medium text-gray-900">My Tickets</h3>
            <p className="text-sm text-gray-600 mt-1">Check status</p>
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
            <div>
              <p className="font-medium">Ticket #TKT-12345 raised</p>
              <p className="text-sm text-gray-600">Plumbing Issue • 2 hours ago</p>
            </div>
            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">Open</span>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
            <div>
              <p className="font-medium">Washing machine slot booked</p>
              <p className="text-sm text-gray-600">Tomorrow, 10:00 AM • 1 day ago</p>
            </div>
            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">Confirmed</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantHome;