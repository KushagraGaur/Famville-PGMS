const mongoose = require('mongoose');

const washingMachineSlotSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  startTime: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
  },
  endTime: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
  },
  duration: {
    type: Number,
    default: 30
  },
  tenant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  tenantName: String,
  roomNumber: String,
  isBooked: {
    type: Boolean,
    default: false
  },
  bookedAt: Date
}, { timestamps: true });

// Compound index for date and startTime
washingMachineSlotSchema.index({ date: 1, startTime: 1 }, { unique: true });

module.exports = mongoose.model('WashingMachineSlot', washingMachineSlotSchema);