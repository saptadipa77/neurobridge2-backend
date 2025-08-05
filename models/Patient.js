const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  age: Number,
  gender: String,
  medicalConditions: [String],
  caregiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Optional
});

module.exports = mongoose.model('Patient', patientSchema);
