const express = require('express');
const router = express.Router();
const { auth, requireRole } = require('../middleware/auth');
const WashingMachineSlot = require('../models/WashingMachineSlot');
const TenantProfile = require('../models/TenantProfile');

// Get available slots for a date
router.get('/available/:date', auth, async (req, res) => {
  try {
    const date = new Date(req.params.date);
    const slots = await WashingMachineSlot.find({
      date: {
        $gte: new Date(date.setHours(0, 0, 0, 0)),
        $lt: new Date(date.setHours(23, 59, 59, 999))
      }
    }).sort({ startTime: 1 });

    res.json(slots);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Book a slot (Tenant only)
router.post('/book/:id', auth, requireRole('tenant'), async (req, res) => {
  try {
    const slot = await WashingMachineSlot.findById(req.params.id);
    
    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    if (slot.isBooked) {
      return res.status(400).json({ error: 'Slot already booked' });
    }

    // Get tenant profile
    const profile = await TenantProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(400).json({ error: 'Complete onboarding first' });
    }

    // Check if tenant already has a booking for this date
    const existingBooking = await WashingMachineSlot.findOne({
      date: slot.date,
      tenant: req.user._id
    });

    if (existingBooking) {
      return res.status(400).json({ error: 'You already have a booking for this date' });
    }

    // Update slot
    slot.tenant = req.user._id;
    slot.tenantName = profile.fullName;
    slot.roomNumber = profile.roomNumber;
    slot.isBooked = true;
    slot.bookedAt = new Date();

    await slot.save();
    res.json({ message: 'Slot booked successfully', slot });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cancel booking (Tenant only)
router.post('/cancel/:id', auth, requireRole('tenant'), async (req, res) => {
  try {
    const slot = await WashingMachineSlot.findById(req.params.id);
    
    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    if (!slot.isBooked || slot.tenant.toString() !== req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot cancel this booking' });
    }

    // Free the slot
    slot.tenant = null;
    slot.tenantName = null;
    slot.roomNumber = null;
    slot.isBooked = false;
    slot.bookedAt = null;

    await slot.save();
    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate slots for a date (Admin only - to be called daily via cron)
router.post('/generate/:date', auth, requireRole('admin'), async (req, res) => {
  try {
    const date = new Date(req.params.date);
    const slots = [];
    
    // Generate slots from 6 AM to 10 PM (30-minute intervals)
    for (let hour = 6; hour < 22; hour++) {
      for (let minute of [0, 30]) {
        const startTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const endHour = minute === 30 ? hour + 1 : hour;
        const endMinute = minute === 30 ? 0 : 30;
        const endTime = `${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`;

        slots.push({
          date: new Date(date.setHours(0, 0, 0, 0)),
          startTime,
          endTime,
          duration: 30
        });
      }
    }

    // Insert slots (ignore duplicates)
    await WashingMachineSlot.insertMany(slots, { ordered: false });
    res.json({ message: `Generated ${slots.length} slots for ${req.params.date}` });
  } catch (error) {
    // Ignore duplicate key errors
    if (error.code !== 11000) {
      res.status(500).json({ error: error.message });
    } else {
      res.json({ message: 'Slots already generated for this date' });
    }
  }
});

module.exports = router;