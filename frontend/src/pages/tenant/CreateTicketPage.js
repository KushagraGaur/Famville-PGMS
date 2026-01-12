import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { ticketAPI } from '../../services/api';
import { toast } from 'react-toastify';

const ticketCategories = {
  'Housekeeping': ['Room Cleaning', 'Bathroom Cleaning', 'Room + Bathroom Cleaning'],
  'Carpentry Issue': ['Furniture Repair', 'Door/Window Issue', 'Other'],
  'Electrical Issue': ['Light Problem', 'Socket Issue', 'Power Failure'],
  'Plumbing Issue': ['Tap Leakage', 'Toilet Problem', 'Drainage Issue'],
  'Drinking Water Issue': ['Water Purifier', 'No Water', 'Water Quality']
};

const CreateTicketPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    category: '',
    subcategory: '',
    date: new Date(),
    slot: 'morning',
    description: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: value,
      ...(name === 'category' && { subcategory: '' }) // Reset subcategory when category changes
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await ticketAPI.createTicket({
        ...formData,
        date: formData.date.toISOString().split('T')[0]
      });
      toast.success('Ticket raised successfully!');
      navigate('/tenant/tickets');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to raise ticket');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Raise a New Ticket</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full p-3 border rounded"
            required
          >
            <option value="">Select Category</option>
            {Object.keys(ticketCategories).map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        {formData.category && (
          <div>
            <label className="block text-sm font-medium mb-2">Subcategory</label>
            <select
              name="subcategory"
              value={formData.subcategory}
              onChange={handleChange}
              className="w-full p-3 border rounded"
              required
            >
              <option value="">Select Subcategory</option>
              {ticketCategories[formData.category].map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Date</label>
            <DatePicker
              selected={formData.date}
              onChange={(date) => setFormData(prev => ({ ...prev, date }))}
              className="w-full p-3 border rounded"
              minDate={new Date()}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Time Slot</label>
            <select
              name="slot"
              value={formData.slot}
              onChange={handleChange}
              className="w-full p-3 border rounded"
              required
            >
              <option value="morning">Morning (9 AM - 12 PM)</option>
              <option value="evening">Evening (4 PM - 7 PM)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Description (Optional)</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full p-3 border rounded"
            rows="4"
            placeholder="Provide additional details about the issue..."
          />
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => navigate('/tenant/tickets')}
            className="px-6 py-3 border rounded font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded font-medium disabled:opacity-50"
          >
            {loading ? 'Creating Ticket...' : 'Raise Ticket'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateTicketPage;