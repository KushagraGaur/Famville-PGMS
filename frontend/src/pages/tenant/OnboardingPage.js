import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const OnboardingPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    roomNumber: '',
    rentAgreement: null,
    governmentId: null
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setFormData(prev => ({ ...prev, [name]: files[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Replace with your actual API call
      const token = localStorage.getItem('token');
      const data = new FormData();
      data.append('fullName', formData.fullName);
      data.append('phone', formData.phone);
      data.append('roomNumber', formData.roomNumber);
      if (formData.rentAgreement) data.append('rentAgreement', formData.rentAgreement);
      if (formData.governmentId) data.append('governmentId', formData.governmentId);

      const response = await fetch('http://localhost:5000/api/tenants/onboarding', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: data
      });

      if (response.ok) {
        toast.success('Onboarding completed successfully!');
        navigate('/tenant');
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Failed to complete onboarding');
      }
    } catch (error) {
      toast.error('Connection error. Please check if backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Complete Your Onboarding</h1>
      <p className="text-gray-600 mb-8">Please provide the following information to complete your registration.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Full Name</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full p-3 border rounded"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full p-3 border rounded"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Room Number</label>
          <input
            type="text"
            name="roomNumber"
            value={formData.roomNumber}
            onChange={handleChange}
            className="w-full p-3 border rounded"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Rent Agreement (PDF/Image)</label>
          <input
            type="file"
            name="rentAgreement"
            onChange={handleFileChange}
            className="w-full p-3 border rounded"
            accept=".pdf,.jpg,.jpeg,.png"
            required
          />
          <p className="text-sm text-gray-500 mt-1">Upload your signed rent agreement</p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Government ID (PDF/Image)</label>
          <input
            type="file"
            name="governmentId"
            onChange={handleFileChange}
            className="w-full p-3 border rounded"
            accept=".pdf,.jpg,.jpeg,.png"
            required
          />
          <p className="text-sm text-gray-500 mt-1">Aadhar Card, PAN Card, or Driving License</p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded font-medium disabled:opacity-50"
        >
          {loading ? 'Submitting...' : 'Complete Onboarding'}
        </button>
      </form>
    </div>
  );
};

export default OnboardingPage;