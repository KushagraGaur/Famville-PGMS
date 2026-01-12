import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const AdminHome = () => {
  const [stats, setStats] = useState({
    totalTenants: 0,
    openTickets: 0,
    pendingVerification: 0,
    todaySlots: 0
  });
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // In real app, you'd have a dedicated dashboard endpoint
      // For now, we'll use mock data
      setStats({
        totalTenants: 12,
        openTickets: 5,
        pendingVerification: 3,
        todaySlots: 8
      });

      setRecentTickets([
        { id: 1, tenant: 'John Doe', category: 'Plumbing', status: 'open', time: '2 hours ago' },
        { id: 2, tenant: 'Jane Smith', category: 'Electrical', status: 'on-hold', time: '4 hours ago' },
        { id: 3, tenant: 'Bob Wilson', category: 'Housekeeping', status: 'closed', time: '1 day ago' }
      ]);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'on-hold': return 'bg-yellow-100 text-yellow-800';
      case 'closed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Overview of Famville PG management</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
              <span className="text-blue-600 text-2xl">👥</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Tenants</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalTenants}</p>
            </div>
          </div>
          <div className="mt-4">
            <Link 
              to="/admin/tenants"
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              View all tenants →
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-red-100 rounded-md p-3">
              <span className="text-red-600 text-2xl">📋</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Open Tickets</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.openTickets}</p>
            </div>
          </div>
          <div className="mt-4">
            <Link 
              to="/admin/tickets"
              className="text-red-600 hover:text-red-800 text-sm font-medium"
            >
              Manage tickets →
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-yellow-100 rounded-md p-3">
              <span className="text-yellow-600 text-2xl">🔄</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Verification</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.pendingVerification}</p>
            </div>
          </div>
          <div className="mt-4">
            <Link 
              to="/admin/tenants"
              className="text-yellow-600 hover:text-yellow-800 text-sm font-medium"
            >
              Verify tenants →
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
              <span className="text-purple-600 text-2xl">🧺</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Today's Slots</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.todaySlots}</p>
            </div>
          </div>
          <div className="mt-4">
            <Link 
              to="/admin/slots"
              className="text-purple-600 hover:text-purple-800 text-sm font-medium"
            >
              View slots →
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8 bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/admin/tenants"
            className="bg-blue-50 hover:bg-blue-100 rounded-lg p-4 text-center transition-colors"
          >
            <div className="text-blue-600 text-3xl mb-2">👥</div>
            <h3 className="font-medium text-gray-900">Manage Tenants</h3>
            <p className="text-sm text-gray-600 mt-1">View & verify tenants</p>
          </Link>

          <Link
            to="/admin/tickets"
            className="bg-red-50 hover:bg-red-100 rounded-lg p-4 text-center transition-colors"
          >
            <div className="text-red-600 text-3xl mb-2">📋</div>
            <h3 className="font-medium text-gray-900">Handle Tickets</h3>
            <p className="text-sm text-gray-600 mt-1">Resolve tenant issues</p>
          </Link>

          <Link
            to="/admin/slots"
            className="bg-purple-50 hover:bg-purple-100 rounded-lg p-4 text-center transition-colors"
          >
            <div className="text-purple-600 text-3xl mb-2">🧺</div>
            <h3 className="font-medium text-gray-900">Washing Slots</h3>
            <p className="text-sm text-gray-600 mt-1">Manage bookings</p>
          </Link>

          <button
            onClick={() => toast.info('Feature coming soon!')}
            className="bg-green-50 hover:bg-green-100 rounded-lg p-4 text-center transition-colors"
          >
            <div className="text-green-600 text-3xl mb-2">📊</div>
            <h3 className="font-medium text-gray-900">Reports</h3>
            <p className="text-sm text-gray-600 mt-1">View analytics</p>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Tickets */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Recent Tickets</h2>
              <Link to="/admin/tickets" className="text-blue-600 hover:text-blue-800 text-sm">
                View all →
              </Link>
            </div>
          </div>
          <div className="p-6">
            {recentTickets.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No recent tickets</p>
            ) : (
              <div className="space-y-4">
                {recentTickets.map(ticket => (
                  <div key={ticket.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <div>
                      <p className="font-medium">{ticket.tenant}</p>
                      <p className="text-sm text-gray-600">{ticket.category} • {ticket.time}</p>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs ${getStatusColor(ticket.status)}`}>
                      {ticket.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Pending Actions */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-xl font-bold text-gray-900">Pending Actions</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded">
                <div>
                  <p className="font-medium">Tenant Verification</p>
                  <p className="text-sm text-gray-600">{stats.pendingVerification} tenants pending</p>
                </div>
                <Link
                  to="/admin/tenants"
                  className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded text-sm hover:bg-yellow-200"
                >
                  Review
                </Link>
              </div>

              <div className="flex items-center justify-between p-3 bg-blue-50 rounded">
                <div>
                  <p className="font-medium">Open Tickets</p>
                  <p className="text-sm text-gray-600">{stats.openTickets} tickets need attention</p>
                </div>
                <Link
                  to="/admin/tickets"
                  className="bg-blue-100 text-blue-800 px-3 py-1 rounded text-sm hover:bg-blue-200"
                >
                  Handle
                </Link>
              </div>

              <div className="flex items-center justify-between p-3 bg-purple-50 rounded">
                <div>
                  <p className="font-medium">Today's Washing Slots</p>
                  <p className="text-sm text-gray-600">{stats.todaySlots} slots booked today</p>
                </div>
                <Link
                  to="/admin/slots"
                  className="bg-purple-100 text-purple-800 px-3 py-1 rounded text-sm hover:bg-purple-200"
                >
                  View
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminHome;