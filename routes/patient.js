const express = require('express');
const Patient = require('../models/Patient');
const router = express.Router();

// Create new patient profile
router.post('/', async (req, res) => {
  try {
    const profile = new Patient(req.body);
    await profile.save();
    res.status(201).json(profile);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get all patient profiles (for now)
router.get('/', async (req, res) => {
  try {
    const patients = await Patient.find().populate('caregiverId', 'name email');
    res.json(patients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
