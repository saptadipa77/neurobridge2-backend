const mongoose = require('mongoose');

const MoodSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  mood: {
    type: String,
    enum: ['happy', 'sad', 'angry', 'anxious', 'neutral'],
    required: true
  },
  note: {
    type: String
  },
  date: {
    type: Date,
    default: () => new Date().setHours(0, 0, 0, 0),  // Only one mood per day
    unique: true
  }
});

module.exports = mongoose.model('Mood', MoodSchema);
