/*const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const router = express.Router();
const Memory = require('../models/Memory');

const upload = multer({ dest: 'uploads/' });

// POST /api/speech/voice-to-text
router.post('/voice-to-text', upload.single('audio'), async (req, res) => {
  try {
    const audioPath = req.file.path;
    const { patient } = req.body;

    // Whisper API Call
    const formData = new FormData();
    formData.append('file', fs.createReadStream(audioPath));
    formData.append('model', 'whisper-1');

    const response = await axios.post('https://api.openai.com/v1/audio/transcriptions', formData, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        ...formData.getHeaders()
      }
    });

    const transcribedText = response.data.text;
//     const today = new Date().toLocaleDateString('en-IN');

//     const memory = new Memory({
//       patient,
//       title: `Voice Note - ${today}`,
//       description: transcribedText,
//       mood: 'neutral' // default mood for now
//     });
//     await memory.save();

//     fs.unlinkSync(audioPath); // clean up

//     res.status(200).json({
//       message: 'Audio transcribed and memory saved',
//       transcription: transcribedText,
//       memory
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: 'Failed to process audio' });
//   }
const sentimentRes = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a mood detection assistant. Return the user\'s mood based on this text using one word from: happy, sad, angry, anxious, neutral.'
          },
          {
            role: 'user',
            content: transcribedText
          }
        ],
        max_tokens: 10,
        temperature: 0
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    let mood = sentimentRes.data.choices[0].message.content.trim().toLowerCase();
    if (!['happy', 'sad', 'angry', 'anxious', 'neutral'].includes(mood)) {
      mood = 'neutral';
    }

    // Save to Memory
    const today = new Date().toLocaleDateString('en-IN');
    const memory = new Memory({
      patient,
      title: `Voice Note - ${today}`,
      description: transcribedText,
      mood
    });
    await memory.save();

    fs.unlinkSync(audioPath); // cleanup

    res.status(200).json({
      message: 'Audio transcribed, mood detected, and memory saved',
      transcription: transcribedText,
      mood,
      memory
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to process audio' });
  }
});

module.exports = router;*/
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const router = express.Router();
const Memory = require('../models/Memory');

// Gemini SDK
const { GoogleGenerativeAI } = require("@google/generative-ai");
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

const upload = multer({ dest: 'uploads/' });

// POST /api/speech/voice-to-text
router.post('/voice-to-text', upload.single('audio'), async (req, res) => {
  try {
    const audioPath = req.file.path;
    const { patient } = req.body;

    // 🔹 Step 1: Transcribe Audio using Gemini
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const fileBuffer = fs.readFileSync(audioPath);
    const result = await model.generateContent([
      {
        role: "user",
        parts: [
          { inlineData: { data: fileBuffer.toString("base64"), mimeType: "audio/wav" } },
          { text: "Transcribe this audio into plain text." }
        ]
      }
    ]);

    const transcribedText = result.response.text();

    // 🔹 Step 2: Mood Detection with Gemini
    const moodPrompt = `
      You are a mood detection assistant. 
      Return the user's mood in ONE word from this list ONLY: happy, sad, angry, anxious, neutral.
      Text: "${transcribedText}"
    `;

    const moodResult = await model.generateContent(moodPrompt);
    let mood = moodResult.response.text().trim().toLowerCase();

    if (!['happy', 'sad', 'angry', 'anxious', 'neutral'].includes(mood)) {
      mood = 'neutral';
    }

    // 🔹 Step 3: Save Memory
    const today = new Date().toLocaleDateString('en-IN');
    const memory = new Memory({
      patient,
      title: `Voice Note - ${today}`,
      description: transcribedText,
      mood
    });
    await memory.save();

    // cleanup
    fs.unlinkSync(audioPath);

    res.status(200).json({
      message: 'Audio transcribed, mood detected, and memory saved',
      transcription: transcribedText,
      mood,
      memory
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to process audio' });
  }
});

module.exports = router;

