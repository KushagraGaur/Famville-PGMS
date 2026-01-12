const mongoose = require('mongoose');

const tenantProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  fullName: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  roomNumber: {
    type: String,
    required: true
  },
  rentAgreement: {
    url: String,
    fileName: String,
    uploadedAt: Date
  },
  governmentId: {
    url: String,
    fileName: String,
    uploadedAt: Date
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'failed'],
    default: 'pending'
  },
  verificationDetails: {
    digilockerId: String,
    verifiedAt: Date,
    remarks: String
  },
  onboardingCompleted: {
    type: Boolean,
    default: false
  },
  checkInDate: {
    type: Date,
    default: Date.now
  },
  checkOutDate: Date,
  isCurrentTenant: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('TenantProfile', tenantProfileSchema);