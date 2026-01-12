const express = require('express');
const router = express.Router();
const { auth, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');
const TenantProfile = require('../models/TenantProfile');
const User = require('../models/User');

// Get tenant profile (Tenant only)
router.get('/profile', auth, requireRole('tenant'), async (req, res) => {
  try {
    const profile = await TenantProfile.findOne({ user: req.user._id });
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Complete onboarding (Tenant only)
router.post('/onboarding', auth, requireRole('tenant'), upload.fields([
  { name: 'rentAgreement', maxCount: 1 },
  { name: 'governmentId', maxCount: 1 }
]), async (req, res) => {
  try {
    const { fullName, phone, roomNumber } = req.body;
    const files = req.files;

    // Check if profile already exists
    const existingProfile = await TenantProfile.findOne({ user: req.user._id });
    if (existingProfile?.onboardingCompleted) {
      return res.status(400).json({ error: 'Onboarding already completed' });
    }

    // Create or update profile
    const profileData = {
      user: req.user._id,
      fullName,
      phone,
      roomNumber,
      verificationStatus: 'pending',
      onboardingCompleted: true
    };

    // Handle file uploads
    if (files.rentAgreement) {
      profileData.rentAgreement = {
        url: `/uploads/${files.rentAgreement[0].filename}`,
        fileName: files.rentAgreement[0].originalname,
        uploadedAt: new Date()
      };
    }

    if (files.governmentId) {
      profileData.governmentId = {
        url: `/uploads/${files.governmentId[0].filename}`,
        fileName: files.governmentId[0].originalname,
        uploadedAt: new Date()
      };
      
      // In production: Call DigiLocker API here
      // const verificationResult = await verifyWithDigiLocker(files.governmentId[0].path);
      // profileData.verificationStatus = verificationResult.status;
      // profileData.verificationDetails = verificationResult.details;
    }

    const profile = existingProfile 
      ? await TenantProfile.findOneAndUpdate(
          { user: req.user._id },
          profileData,
          { new: true, upsert: true }
        )
      : new TenantProfile(profileData);

    await profile.save();

    res.status(201).json({
      message: 'Onboarding completed successfully',
      profile
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;