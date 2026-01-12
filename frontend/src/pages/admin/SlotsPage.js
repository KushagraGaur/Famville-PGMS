import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

const SlotsPage = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'booked', 'available'

  useEffect(() => {
    fetchSlots();
  }, [selectedDate]);

  const fetchSlots = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      
      const response = await fetch(`http://localhost:5000/api/admin/slots?date=${dateStr}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSlots(data);
      } else {
        toast.error('Failed to fetch slots');
      }
    } catch (error) {
      toast.error('Connection error');
    } finally {
      setLoading(false);
    }
  };

  const generateSlots = async () => {
    if (!window.confirm(`Generate washing machine slots for ${format(selectedDate, 'dd/MM/yyyy')}?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      
      const response = await fetch(`http://localhost:5000/api/slots/generate/${dateStr}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        toast.success('Slots generated successfully');
        fetchSlots();
      } else {
        toast.error('Failed to generate slots');
      }
    } catch (error) {
      toast.error('Connection error');
    }
  };

  const getStatusBadge = (slot) => {
    if (!slot.isBooked) {
      return <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">Available</span>;
    } else {
      return <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">Booked</span>;
    }
  };

  const filteredSlots = slots.filter(slot => {
    if (filter === 'all') return true;
    if (filter === 'booked') return slot.isBooked;
    if (filter === 'available') return !slot.isBooked;
    return true;
  });

  const bookedCount = slots.filter(s => s.isBooked).length;
  const availableCount = slots.filter(s => !s.isBooked).length;

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-600">Loading slots...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Washing Machine Management</h1>
        <p className="text-gray-600 mt-2">Manage washing machine slots and bookings</p>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
            <DatePicker
              selected={selectedDate}
              onChange={setSelectedDate}
              className="w-full p-2 border rounded-md"
              minDate={new Date()}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter Slots</label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full p-2 border rounded-md"
            >
              <option value="all">All Slots</option>
              <option value="booked">Booked Only</option>
              <option value="available">Available Only</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Stats</label>
            <div className="text-sm">
              <div className="flex justify-between">
                <span>Booked:</span>
                <span className="font-medium">{bookedCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Available:</span>
                <span className="font-medium">{availableCount}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={generateSlots}
              className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md"
            >
              Generate Slots
            </button>
          </div>
        </div>
      </div>

      {/* Slots Grid */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">
            Slots for {format(selectedDate, 'EEEE, MMMM d, yyyy')}
          </h2>
          <div className="text-sm text-gray-600">
            Showing {filteredSlots.length} of {slots.length} slots
          </div>
        </div>

        {filteredSlots.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="text-gray-400 text-5xl mb-4">🧺</div>
            <h3 className="text-xl font-medium text-gray-900 mb-2">No slots found</h3>
            <p className="text-gray-600 mb-4">
              {slots.length === 0 
                ? 'No slots generated for this date. Click "Generate Slots" to create them.'
                : `No ${filter} slots found for this date.`
              }
            </p>
            {slots.length === 0 && (
              <button
                onClick={generateSlots}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md"
              >
                Generate Slots
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredSlots.map(slot => (
              <div
                key={slot._id}
                className={`border rounded-lg p-4 ${slot.isBooked ? 'bg-blue-50' : 'bg-white'}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-bold text-lg">
                      {slot.startTime} - {slot.endTime}
                    </p>
                    <p className="text-sm text-gray-600">{slot.duration} minutes</p>
                  </div>
                  {getStatusBadge(slot)}
                </div>
                
                {slot.isBooked ? (
                  <div className="mt-3 pt-3 border-t">
                    <p className="font-medium text-gray-900">{slot.tenantName}</p>
                    <p className="text-sm text-gray-600">Room {slot.roomNumber}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Booked at: {slot.bookedAt ? format(new Date(slot.bookedAt), 'hh:mm a') : 'N/A'}
                    </p>
                  </div>
                ) : (
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-gray-500 text-sm">No booking yet</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
              <span className="text-blue-600 text-2xl">🧺</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Slots</p>
              <p className="text-2xl font-semibold text-gray-900">{slots.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
              <span className="text-green-600 text-2xl">✅</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Available Slots</p>
              <p className="text-2xl font-semibold text-gray-900">{availableCount}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
              <span className="text-purple-600 text-2xl">📅</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Booked Slots</p>
              <p className="text-2xl font-semibold text-gray-900">{bookedCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Actions */}
      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Admin Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => {
              // Export slots data
              toast.info('Export feature coming soon');
            }}
            className="bg-gray-50 hover:bg-gray-100 text-gray-700 px-4 py-3 rounded-md font-medium"
          >
            Export Slots Data
          </button>
          
          <button
            onClick={() => {
              // View monthly report
              toast.info('Monthly report feature coming soon');
            }}
            className="bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-3 rounded-md font-medium"
          >
            View Monthly Report
          </button>
          
          <button
            onClick={() => {
              // Clear old slots
              if (window.confirm('Clear all old slots? This cannot be undone.')) {
                toast.info('Clear slots feature coming soon');
              }
            }}
            className="bg-red-50 hover:bg-red-100 text-red-700 px-4 py-3 rounded-md font-medium"
          >
            Clear Old Slots
          </button>
        </div>
      </div>
    </div>
  );
};

export default SlotsPage;