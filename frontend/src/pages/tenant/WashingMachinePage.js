import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import { format } from 'date-fns';
import { slotAPI } from '../../services/api';
import { toast } from 'react-toastify';

const WashingMachinePage = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    loadSlots();
  }, [selectedDate]);

  const loadSlots = async () => {
    setLoading(true);
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const response = await slotAPI.getAvailableSlots(dateStr);
      setSlots(response.data);
    } catch (error) {
      toast.error('Failed to load slots');
    } finally {
      setLoading(false);
    }
  };

  const handleBookSlot = async (slotId) => {
    if (!window.confirm('Book this slot?')) return;

    setBooking(true);
    try {
      await slotAPI.bookSlot(slotId);
      toast.success('Slot booked successfully!');
      loadSlots(); // Refresh slots
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to book slot');
    } finally {
      setBooking(false);
    }
  };

  const handleCancelBooking = async (slotId) => {
    if (!window.confirm('Cancel this booking?')) return;

    setBooking(true);
    try {
      await slotAPI.cancelBooking(slotId);
      toast.success('Booking cancelled successfully!');
      loadSlots(); // Refresh slots
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to cancel booking');
    } finally {
      setBooking(false);
    }
  };

  const getStatusColor = (slot) => {
    if (!slot.isBooked) return 'bg-green-100 text-green-800';
    if (slot.tenant === JSON.parse(localStorage.getItem('user')).id) {
      return 'bg-blue-100 text-blue-800';
    }
    return 'bg-red-100 text-red-800';
  };

  const getStatusText = (slot) => {
    if (!slot.isBooked) return 'Available';
    if (slot.tenant === JSON.parse(localStorage.getItem('user')).id) {
      return 'Booked by You';
    }
    return 'Occupied';
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Washing Machine Slots</h1>
        <div className="flex items-center gap-4">
          <label className="font-medium">Select Date:</label>
          <DatePicker
            selected={selectedDate}
            onChange={setSelectedDate}
            className="p-2 border rounded"
            minDate={new Date()}
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading slots...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {slots.map(slot => (
            <div
              key={slot._id}
              className={`border rounded-lg p-4 ${getStatusColor(slot)}`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-lg">
                    {slot.startTime} - {slot.endTime}
                  </p>
                  <p className="text-sm mt-1">{getStatusText(slot)}</p>
                  {slot.isBooked && slot.tenantName && (
                    <p className="text-sm mt-1">
                      {slot.tenant === JSON.parse(localStorage.getItem('user')).id
                        ? `You (Room ${slot.roomNumber})`
                        : `${slot.tenantName} (Room ${slot.roomNumber})`
                      }
                    </p>
                  )}
                </div>
                
                <div>
                  {slot.isBooked ? (
                    slot.tenant === JSON.parse(localStorage.getItem('user')).id && (
                      <button
                        onClick={() => handleCancelBooking(slot._id)}
                        disabled={booking}
                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded text-sm"
                      >
                        Cancel
                      </button>
                    )
                  ) : (
                    <button
                      onClick={() => handleBookSlot(slot._id)}
                      disabled={booking}
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded text-sm"
                    >
                      Book Slot
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WashingMachinePage;