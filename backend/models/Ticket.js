const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  ticketId: {
    type: String,
    unique: true,
    required: true
  },
  tenant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tenantName: {
    type: String,
    required: true
  },
  roomNumber: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Housekeeping', 'Carpentry', 'Electrical', 'Plumbing', 'Drinking Water']
  },
  subcategory: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  slot: {
    type: String,
    enum: ['morning', 'evening'],
    required: true
  },
  description: String,
  status: {
    type: String,
    enum: ['open', 'on-hold', 'closed'],
    default: 'open'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  assignedTo: String,
  comments: [{
    user: String,
    text: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  closedAt: Date,
  closedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, { timestamps: true });

// Generate ticket ID before saving
ticketSchema.pre('save', function(next) {
  if (!this.ticketId) {
    const prefix = 'TKT';
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.ticketId = `${prefix}-${timestamp}-${random}`;
  }
  next();
});

module.exports = mongoose.model('Ticket', ticketSchema);