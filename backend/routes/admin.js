const express = require('express');
const router = express.Router();
const { auth, requireRole } = require('../middleware/auth');
const Ticket = require('../models/Ticket');
const TenantProfile = require('../models/TenantProfile');
const WashingMachineSlot = require('../models/WashingMachineSlot');

// Get all tenants
router.get('/tenants', auth, requireRole('admin'), async (req, res) => {
  try {
    const tenants = await TenantProfile.find({ isCurrentTenant: true })
      .populate('user', 'email phone')
      .sort({ createdAt: -1 });
    
    res.json(tenants);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tenant by ID
router.get('/tenants/:id', auth, requireRole('admin'), async (req, res) => {
  try {
    const tenant = await TenantProfile.findById(req.params.id)
      .populate('user', 'email phone');
    
    if (!tenant) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    res.json(tenant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update tenant verification status
router.put('/tenants/:id/verification', auth, requireRole('admin'), async (req, res) => {
  try {
    const { status, remarks } = req.body;
    
    const tenant = await TenantProfile.findByIdAndUpdate(
      req.params.id,
      {
        verificationStatus: status,
        'verificationDetails.remarks': remarks,
        'verificationDetails.verifiedAt': new Date()
      },
      { new: true }
    );

    res.json(tenant);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all tickets (Admin view)
router.get('/tickets', auth, requireRole('admin'), async (req, res) => {
  try {
    const { date, status } = req.query;
    let query = {};

    if (date) {
      const queryDate = new Date(date);
      query.date = {
        $gte: new Date(queryDate.setHours(0, 0, 0, 0)),
        $lt: new Date(queryDate.setHours(23, 59, 59, 999))
      };
    }

    if (status) {
      query.status = status;
    }

    const tickets = await Ticket.find(query)
      .sort({ date: 1, slot: 1, category: 1 })
      .populate('tenant', 'email phone');

    // Group by date, then by slot, then by category
    const groupedTickets = tickets.reduce((acc, ticket) => {
      const dateStr = ticket.date.toISOString().split('T')[0];
      if (!acc[dateStr]) acc[dateStr] = { morning: [], evening: [] };
      
      if (ticket.slot === 'morning') {
        acc[dateStr].morning.push(ticket);
      } else {
        acc[dateStr].evening.push(ticket);
      }
      
      return acc;
    }, {});

    res.json({ tickets, grouped: groupedTickets });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update ticket status
router.put('/tickets/:id/status', auth, requireRole('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    
    const updateData = { status };
    if (status === 'closed') {
      updateData.closedAt = new Date();
      updateData.closedBy = req.user._id;
    }

    const ticket = await Ticket.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all washing machine slots
router.get('/slots', auth, requireRole('admin'), async (req, res) => {
  try {
    const { date } = req.query;
    let query = {};

    if (date) {
      const queryDate = new Date(date);
      query.date = {
        $gte: new Date(queryDate.setHours(0, 0, 0, 0)),
        $lt: new Date(queryDate.setHours(23, 59, 59, 999))
      };
    }

    const slots = await WashingMachineSlot.find(query)
      .populate('tenant', 'email phone')
      .sort({ date: 1, startTime: 1 });

    res.json(slots);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;