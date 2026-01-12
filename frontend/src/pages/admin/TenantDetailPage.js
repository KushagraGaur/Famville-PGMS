import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const TenantDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState('');

  useEffect(() => {
    if (id) {
      fetchTenantDetails();
    }
  }, [id]);

  const fetchTenantDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/tenants/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setTenant(data);
        setVerificationStatus(data.verificationStatus);
      } else {
        toast.error('Failed to fetch tenant details');
        navigate('/admin/tenants');
      }
    } catch (error) {
      toast.error('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!verificationStatus || verificationStatus === tenant.verificationStatus) {
      return;
    }

    setUpdating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/tenants/${id}/verification`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: verificationStatus,
          remarks: `Status changed to ${verificationStatus}`
        })
      });
      
      if (response.ok) {
        const updatedTenant = await response.json();
        setTenant(updatedTenant);
        toast.success('Verification status updated successfully');
      } else {
        toast.error('Failed to update status');
      }
    } catch (error) {
      toast.error('Connection error');
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending': { color: 'bg-yellow-100 text-yellow-800', text: 'Pending' },
      'verified': { color: 'bg-green-100 text-green-800', text: 'Verified' },
      'failed': { color: 'bg-red-100 text-red-800', text: 'Failed' }
    };
    
    const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800', text: 'Unknown' };
    
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-600">Loading tenant details...</div>
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 text-5xl mb-4">👤</div>
        <h3 className="text-xl font-medium text-gray-900 mb-2">Tenant not found</h3>
        <p className="text-gray-600 mb-4">The requested tenant does not exist.</p>
        <button
          onClick={() => navigate('/admin/tenants')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
        >
          Back to Tenants
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <button
              onClick={() => navigate('/admin/tenants')}
              className="text-blue-600 hover:text-blue-800 mb-4"
            >
              ← Back to Tenants
            </button>
            <h1 className="text-3xl font-bold text-gray-900">Tenant Details</h1>
            <p className="text-gray-600 mt-2">View and manage tenant information</p>
          </div>
          
          <div className="flex items-center space-x-3">
            <div>
              {getStatusBadge(tenant.verificationStatus)}
            </div>
            <select
              value={verificationStatus}
              onChange={(e) => setVerificationStatus(e.target.value)}
              className="border rounded-md px-3 py-2"
            >
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="failed">Failed</option>
            </select>
            <button
              onClick={handleStatusUpdate}
              disabled={updating || verificationStatus === tenant.verificationStatus}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md disabled:opacity-50"
            >
              {updating ? 'Updating...' : 'Update'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Personal Info */}
        <div className="lg:col-span-2 space-y-8">
          {/* Personal Information */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Personal Information</h2>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                  <p className="text-lg font-medium text-gray-900">{tenant.fullName}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Room Number</label>
                  <p className="text-lg font-medium text-gray-900">{tenant.roomNumber}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
                  <p className="text-lg font-medium text-gray-900">{tenant.phone}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Email Address</label>
                  <p className="text-lg font-medium text-gray-900">{tenant.user?.email}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Check-in Date</label>
                  <p className="text-lg font-medium text-gray-900">{formatDate(tenant.checkInDate)}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Onboarding Date</label>
                  <p className="text-lg font-medium text-gray-900">{formatDate(tenant.createdAt)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Documents Section */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Documents</h2>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Rent Agreement */}
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-3">Rent Agreement</h3>
                  
                  {tenant.rentAgreement?.url ? (
                    <>
                      <div className="mb-3">
                        <p className="text-sm text-gray-600 mb-1">File: {tenant.rentAgreement.fileName}</p>
                        <p className="text-xs text-gray-500">
                          Uploaded: {formatDate(tenant.rentAgreement.uploadedAt)}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <a
                          href={`http://localhost:5000${tenant.rentAgreement.url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded text-center text-sm"
                        >
                          View Document
                        </a>
                        <a
                          href={`http://localhost:5000${tenant.rentAgreement.url}`}
                          download
                          className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-700 px-3 py-2 rounded text-center text-sm"
                        >
                          Download
                        </a>
                      </div>
                    </>
                  ) : (
                    <p className="text-gray-500">No rent agreement uploaded</p>
                  )}
                </div>

                {/* Government ID */}
                <div className="border rounded-lg p-4">
                  <h3 className="font-medium text-gray-900 mb-3">Government ID</h3>
                  
                  {tenant.governmentId?.url ? (
                    <>
                      <div className="mb-3">
                        <p className="text-sm text-gray-600 mb-1">File: {tenant.governmentId.fileName}</p>
                        <p className="text-xs text-gray-500">
                          Uploaded: {formatDate(tenant.governmentId.uploadedAt)}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <a
                          href={`http://localhost:5000${tenant.governmentId.url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded text-center text-sm"
                        >
                          View ID
                        </a>
                        <a
                          href={`http://localhost:5000${tenant.governmentId.url}`}
                          download
                          className="flex-1 bg-gray-50 hover:bg-gray-100 text-gray-700 px-3 py-2 rounded text-center text-sm"
                        >
                          Download
                        </a>
                      </div>
                    </>
                  ) : (
                    <p className="text-gray-500">No government ID uploaded</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Status & Actions */}
        <div className="space-y-6">
          {/* Verification Status Card */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Verification Status</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Current Status</span>
                {getStatusBadge(tenant.verificationStatus)}
              </div>
              
              {tenant.verificationDetails?.verifiedAt && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Verified On</label>
                  <p className="text-gray-900">{formatDate(tenant.verificationDetails.verifiedAt)}</p>
                </div>
              )}
              
              {tenant.verificationDetails?.remarks && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Remarks</label>
                  <p className="text-gray-700 text-sm">{tenant.verificationDetails.remarks}</p>
                </div>
              )}
              
              <div className="pt-4 border-t">
                <label className="block text-sm font-medium text-gray-500 mb-2">Update Status</label>
                <div className="flex space-x-2">
                  <select
                    value={verificationStatus}
                    onChange={(e) => setVerificationStatus(e.target.value)}
                    className="flex-1 border rounded-md px-3 py-2"
                  >
                    <option value="pending">Pending</option>
                    <option value="verified">Verified</option>
                    <option value="failed">Failed</option>
                  </select>
                  <button
                    onClick={handleStatusUpdate}
                    disabled={updating || verificationStatus === tenant.verificationStatus}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md disabled:opacity-50"
                  >
                    {updating ? '...' : 'Update'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Account Information */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Account Information</h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Account Created</span>
                <span className="font-medium">{formatDate(tenant.createdAt)}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Last Updated</span>
                <span className="font-medium">{formatDate(tenant.updatedAt)}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Onboarding Status</span>
                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                  {tenant.onboardingCompleted ? 'Completed' : 'Pending'}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Current Tenant</span>
                <span className={`text-xs px-2 py-1 rounded ${tenant.isCurrentTenant ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {tenant.isCurrentTenant ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
            
            <div className="space-y-3">
              <button
                onClick={() => {
                  // View tickets raised by this tenant
                  toast.info('Feature coming soon: View tenant tickets');
                }}
                className="block w-full bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-3 rounded-md text-left font-medium"
              >
                View Tenant Tickets
              </button>
              
              <button
                onClick={() => {
                  // View washing machine bookings
                  toast.info('Feature coming soon: View booking history');
                }}
                className="block w-full bg-purple-50 hover:bg-purple-100 text-purple-700 px-4 py-3 rounded-md text-left font-medium"
              >
                View Booking History
              </button>
              
              <button
                onClick={() => {
                  // Contact tenant
                  toast.info(`Contact ${tenant.fullName} at ${tenant.phone}`);
                }}
                className="block w-full bg-green-50 hover:bg-green-100 text-green-700 px-4 py-3 rounded-md text-left font-medium"
              >
                Contact Tenant
              </button>
              
              <button
                onClick={() => {
                  // Mark as offboarded
                  if (window.confirm(`Mark ${tenant.fullName} as checked out?`)) {
                    toast.info('Tenant offboarding feature coming soon');
                  }
                }}
                className="block w-full bg-red-50 hover:bg-red-100 text-red-700 px-4 py-3 rounded-md text-left font-medium"
              >
                Mark as Checked Out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantDetailPage;