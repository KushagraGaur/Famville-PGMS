const express = require('express');
const router = express.Router();
const { auth, requireRole } = require('../middleware/auth');
const Ticket = require('../models/Ticket');
const TenantProfile = require('../models/TenantProfile');

// Get all tickets for tenant
router.get('/', auth, requireRole('tenant'), async (req, res) => {
  try {
    const tickets = await Ticket.find({ tenant: req.user._id })
      .sort({ createdAt: -1 })
      .select('-comments');
    
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create ticket (Tenant only)
router.post('/', auth, requireRole('tenant'), async (req, res) => {
  try {
    const { category, subcategory, date, slot, description } = req.body;
    
    // Get tenant profile for name and room number
    const profile = await TenantProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(400).json({ error: 'Complete onboarding first' });
    }

    const ticket = new Ticket({
      tenant: req.user._id,
      tenantName: profile.fullName,
      roomNumber: profile.roomNumber,
      category,
      subcategory,
      date,
      slot,
      description,
      status: 'open'
    });

    await ticket.save();
    res.status(201).json(ticket);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get ticket by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    
    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Check permissions
    if (req.user.role === 'tenant' && ticket.tenant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add comment to ticket
router.post('/:id/comments', auth, async (req, res) => {
  try {
    const { text } = req.body;
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Check permissions
    if (req.user.role === 'tenant' && ticket.tenant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    ticket.comments.push({
      user: req.user.role === 'admin' ? 'Admin' : 'Tenant',
      text
    });

    await ticket.save();
    res.json(ticket);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;