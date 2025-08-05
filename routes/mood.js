const express = require('express');
const router = express.Router();
const Mood = require('../models/Mood');

// Add or update mood for a patient
router.post('/', async (req, res) => {
  try {
    const { patient, mood, note } = req.body;
    const today = new Date().setHours(0, 0, 0, 0);

    let existingMood = await Mood.findOne({ patient, date: today });

    if (existingMood) {
      // update existing mood
      existingMood.mood = mood;
      existingMood.note = note;
      await existingMood.save();
      return res.json({ message: 'Mood updated', data: existingMood });
    }

    const newMood = new Mood({ patient, mood, note, date: today });
    await newMood.save();
    res.status(201).json({ message: 'Mood added', data: newMood });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get mood history for a patient
router.get('/:patientId', async (req, res) => {
  try {
    const moods = await Mood.find({ patient: req.params.patientId }).sort({ date: -1 });
    res.status(200).json(moods);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
