require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db.js');
const authRoutes = require('./routes/auth.js');
const patientRoutes = require('./routes/patient.js');
const caregiverRoutes = require('./routes/caregiver');
const memoryRoutes = require('./routes/memory');
const moodRoutes = require('./routes/mood');
const speechRoutes = require('./routes/speech');
const errorhandler = require('./middleware/errorhandler.js');
const morgan = require('morgan');
const logger = require('./middleware/logger');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));
app.use(logger);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/caregiver', caregiverRoutes);
app.use('/api/memory', memoryRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/speech', speechRoutes);
app.use('/api/auth', require('./routes/auth'));


app.get('/test', (req, res) => {
  res.send('✅ Server is working');
});

// Connect DB and start server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
});

app.use(errorhandler);
