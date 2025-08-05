const express = require('express');
const Caregiver = require('../models/Caregiver');
const router = express.Router();

// Create a caregiver profile
router.post('/', async (req, res) => {
  try {
    const caregiver = new Caregiver(req.body);
    await caregiver.save();
    res.status(201).json(caregiver);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get all caregivers
router.get('/', async (req, res) => {
  try {
    const caregivers = await Caregiver.find().populate('patients', 'age gender');
    res.json(caregivers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
