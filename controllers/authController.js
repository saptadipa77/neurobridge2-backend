const User = require('../models/User');
const Patient = require('../models/Patient');
const Caregiver = require('../models/Caregiver');
const jwt = require('jsonwebtoken');

const generateToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

exports.register = async (req, res) => {
  const { name, email, password, role,age,gender,medicalConditions } = req.body;

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    // Create user
    const user = await User.create({ name, email, password, role,age,gender,medicalConditions });

    // Create role-specific record
    if (role === 'patient') {
      const { age, gender, medicalConditions } = req.body;
      await Patient.create({
        userId: user._id,
        age,
        gender,
        medicalConditions,
      });
    } else if (role === 'caregiver') {
      const { phone, relationshipToPatient } = req.body;
      await Caregiver.create({
        userId: user._id,
        name,
        phone,
        relationshipToPatient,
      });
    }

    const token = generateToken(user);
    res.status(201).json({
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        age: user.age,
        role: user.role,
        medicalConditions: user.medicalConditions || []
      },
      token
    });
  } catch (err) {
    console.error('Register Error:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });

    const token = generateToken(user);
    res.json({
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        age: user.age,
        gender: user.gender,
        medicalConditions: user.medicalConditions,
      },
      token
    });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ error: err.message });
  }
};
