import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/tenants/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      } else if (response.status === 404) {
        // Profile not found - onboarding not completed
        setProfile({ onboardingCompleted: false });
      } else {
        toast.error('Failed to load profile');
      }
    } catch (error) {
      toast.error('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const getVerificationBadge = (status) => {
    const statusConfig = {
      'pending': { color: 'bg-yellow-100 text-yellow-800', text: 'Verification Pending' },
      'verified': { color: 'bg-green-100 text-green-800', text: 'Verified' },
      'failed': { color: 'bg-red-100 text-red-800', text: 'Verification Failed' }
    };
    
    const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800', text: 'Unknown' };
    
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-600">Loading profile...</div>
      </div>
    );
  }

  if (!profile?.onboardingCompleted) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-8">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="text-yellow-600 text-2xl">⚠️</span>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-yellow-800">Onboarding Required</h3>
              <p className="mt-1 text-yellow-700">
                Please complete your onboarding to access all features.
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="text-gray-400 text-6xl mb-4">👤</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Your Profile</h2>
          <p className="text-gray-600 mb-6">
            You need to complete the onboarding process to view your profile.
          </p>
          <a
            href="/tenant/onboarding"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-md font-medium"
          >
            Complete Onboarding
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-600 mt-2">View and manage your account information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Profile Info */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Personal Information</h2>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                  <p className="text-lg font-medium text-gray-900">{profile.fullName}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Room Number</label>
                  <p className="text-lg font-medium text-gray-900">Room {profile.roomNumber}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Phone Number</label>
                  <p className="text-lg font-medium text-gray-900">{profile.phone}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Email Address</label>
                  <p className="text-lg font-medium text-gray-900">{user?.email}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Check-in Date</label>
                  <p className="text-lg font-medium text-gray-900">{formatDate(profile.checkInDate)}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">ID Verification</label>
                  <div className="mt-1">
                    {getVerificationBadge(profile.verificationStatus)}
                  </div>
                </div>
              </div>
              
              {profile.verificationDetails?.remarks && (
                <div className="mt-6 p-4 bg-gray-50 rounded-md">
                  <label className="block text-sm font-medium text-gray-500 mb-1">Verification Remarks</label>
                  <p className="text-gray-700">{profile.verificationDetails.remarks}</p>
                </div>
              )}
            </div>
          </div>

          {/* Documents Section */}
          <div className="mt-8 bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Documents</h2>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-gray-900">Rent Agreement</h3>
                    <span className="text-green-600 text-sm">✓ Uploaded</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    {profile.rentAgreement?.fileName || 'Document uploaded'}
                  </p>
                  {profile.rentAgreement?.url && (
                    <a
                      href={`http://localhost:5000${profile.rentAgreement.url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View Document →
                    </a>
                  )}
                </div>
                
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-gray-900">Government ID</h3>
                    <span className="text-green-600 text-sm">✓ Uploaded</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    {profile.governmentId?.fileName || 'ID uploaded'}
                  </p>
                  {profile.governmentId?.url && (
                    <a
                      href={`http://localhost:5000${profile.governmentId.url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View ID →
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Status & Actions */}
        <div>
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Account Status</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Onboarding</span>
                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">Completed</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-600">ID Verification</span>
                {getVerificationBadge(profile.verificationStatus)}
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Account Status</span>
                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">Active</span>
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t">
              <h4 className="font-medium text-gray-900 mb-3">Need Help?</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• Contact admin for ID verification issues</li>
                <li>• Update documents if expired</li>
                <li>• Report any profile discrepancies</li>
              </ul>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
            
            <div className="space-y-3">
              <a
                href="/tenant/tickets/new"
                className="block w-full bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-3 rounded-md text-center font-medium"
              >
                Raise New Ticket
              </a>
              
              <a
                href="/tenant/slots"
                className="block w-full bg-purple-50 hover:bg-purple-100 text-purple-700 px-4 py-3 rounded-md text-center font-medium"
              >
                Book Washing Machine
              </a>
              
              <button
                onClick={() => {
                  // In production, this would open document update modal
                  toast.info('Contact admin to update documents');
                }}
                className="block w-full bg-gray-50 hover:bg-gray-100 text-gray-700 px-4 py-3 rounded-md text-center font-medium"
              >
                Update Documents
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;