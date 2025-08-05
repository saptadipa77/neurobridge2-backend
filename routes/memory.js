const express = require('express');
const axios = require('axios');
const router = express.Router();
const Memory = require('../models/Memory');
const auth = require('../middleware/auth');

// Create a new memory entry
router.post('/',auth, async (req, res) => {
  try {
    const { patient, title, description, mood } = req.body;
    const newMemory = new Memory({ patient, title, description, mood });
    await newMemory.save();
    res.status(201).json(newMemory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all memories for a patient
router.get('/:patientId',auth, async (req, res) => {
  try {
    const memories = await Memory.find({ patient: req.params.patientId }).sort({ createdAt: -1 });
    res.status(200).json(memories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/all/:patientId',auth, async (req, res) => {
  try {
    const memories = await Memory.find({ patient: req.params.patientId }).sort({ createdAt: -1 });

    const moodCount = memories.reduce((acc, mem) => {
      acc[mem.mood] = (acc[mem.mood] || 0) + 1;
      return acc;
    }, {});

    res.json({ memories, moodSummary: moodCount });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch memories' });
  }
});

router.post('/analyze/:patientId',auth, async (req, res) => {
  try {
    const memories = await Memory.find({ patient: req.params.patientId }).sort({ createdAt: -1 }).limit(10);
    const text = memories.map(m => `(${m.createdAt.toLocaleDateString()}): ${m.description}`).join('\n');

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a compassionate companion summarizing and reflecting on someone’s recent memories.'
          },
          {
            role: 'user',
            content: `Here are my recent memories:\n${text}\nPlease give me a helpful reflection or summary.`
          }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    res.json({ reflection: response.data.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ error: 'AI analysis failed' });
  }
});

router.get('/mood-summary/weekly/:patientId',auth, async (req, res) => {
  try {
    const { patientId } = req.params;

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 6); // past 7 days including today

    const memories = await Memory.find({
      patient: patientId,
      createdAt: { $gte: oneWeekAgo }
    });

    // Group moods by day
    const moodByDay = {};

    for (let i = 0; i < 7; i++) {
      const day = new Date();
      day.setDate(day.getDate() - i);
      const key = day.toISOString().split('T')[0]; // yyyy-mm-dd
      moodByDay[key] = { happy: 0, sad: 0, angry: 0, anxious: 0, neutral: 0 };
    }

    memories.forEach(mem => {
      const day = mem.createdAt.toISOString().split('T')[0];
      if (moodByDay[day] && mem.mood) {
        moodByDay[day][mem.mood] += 1;
      }
    });

    res.json({ moodByDay });
  } catch (err) {
    res.status(500).json({ error: 'Failed to summarize moods' });
  }
});


module.exports = router;
