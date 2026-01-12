import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import { format } from 'date-fns';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';

const TicketsPage = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [tickets, setTickets] = useState([]);
  const [groupedTickets, setGroupedTickets] = useState({});
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    loadTickets();
  }, [selectedDate, statusFilter]);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const response = await adminAPI.getTickets({
        date: dateStr,
        ...(statusFilter && { status: statusFilter })
      });
      setTickets(response.data.tickets);
      setGroupedTickets(response.data.grouped);
    } catch (error) {
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (ticketId, newStatus) => {
    try {
      await adminAPI.updateTicketStatus(ticketId, newStatus);
      toast.success('Ticket status updated');
      loadTickets();
    } catch (error) {
      toast.error('Failed to update ticket status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      open: 'bg-blue-100 text-blue-800',
      'on-hold': 'bg-yellow-100 text-yellow-800',
      closed: 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Ticket Management</h1>
        <div className="flex gap-4">
          <DatePicker
            selected={selectedDate}
            onChange={setSelectedDate}
            className="p-2 border rounded"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2 border rounded"
          >
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="on-hold">On Hold</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading tickets...</div>
      ) : (
        <div className="space-y-8">
          {/* Morning Tickets */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Morning Tickets</h2>
            {groupedTickets[format(selectedDate, 'yyyy-MM-dd')]?.morning?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {groupedTickets[format(selectedDate, 'yyyy-MM-dd')].morning.map(ticket => (
                  <div key={ticket._id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold">{ticket.category} - {ticket.subcategory}</h3>
                        <p className="text-sm text-gray-600">Room {ticket.roomNumber} - {ticket.tenantName}</p>
                        <p className="text-sm mt-2">{ticket.description}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(ticket.status)}`}>
                        {ticket.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex gap-2 mt-4">
                      {ticket.status !== 'closed' && (
                        <>
                          <button
                            onClick={() => handleStatusUpdate(ticket._id, 'on-hold')}
                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-sm"
                          >
                            On Hold
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(ticket._id, 'closed')}
                            className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm"
                          >
                            Close
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No morning tickets for this date</p>
            )}
          </div>

          {/* Evening Tickets */}
          <div>
            <h2 className="text-2xl font-bold mb-4">Evening Tickets</h2>
            {groupedTickets[format(selectedDate, 'yyyy-MM-dd')]?.evening?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {groupedTickets[format(selectedDate, 'yyyy-MM-dd')].evening.map(ticket => (
                  <div key={ticket._id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold">{ticket.category} - {ticket.subcategory}</h3>
                        <p className="text-sm text-gray-600">Room {ticket.roomNumber} - {ticket.tenantName}</p>
                        <p className="text-sm mt-2">{ticket.description}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(ticket.status)}`}>
                        {ticket.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex gap-2 mt-4">
                      {ticket.status !== 'closed' && (
                        <>
                          <button
                            onClick={() => handleStatusUpdate(ticket._id, 'on-hold')}
                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-sm"
                          >
                            On Hold
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(ticket._id, 'closed')}
                            className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm"
                          >
                            Close
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No evening tickets for this date</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketsPage;