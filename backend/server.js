const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection - HARDCODED to Hostel_management
mongoose.connect('mongodb://localhost:27017/Hostel_management')
  .then(() => console.log('✅ MongoDB Connected to Hostel_management'))
  .catch(err => console.log('❌ MongoDB Error:', err.message));

// Root route
app.get('/', (req, res) => {
  res.json({ 
    success: true,
    message: 'Welcome to Hostel Management API',
    endpoints: {
      test: 'GET /api/test',
      signup: 'POST /api/auth/signup',
      login: 'POST /api/auth/login',
      myProfile: 'GET /api/auth/me',
      rooms: 'GET /api/rooms',
      createRoom: 'POST /api/rooms (Admin)',
      myBookings: 'GET /api/bookings/my-bookings',
      createBooking: 'POST /api/bookings',
      myComplaints: 'GET /api/complaints/my-complaints',
      createComplaint: 'POST /api/complaints',
      notices: 'GET /api/notices',
      createNotice: 'POST /api/notices (Admin)'
    }
  });
});

// Test route
app.get('/api/test', (req, res) => {
  res.json({ success: true, message: 'Hostel API Working!' });
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/rooms', require('./routes/roomRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));
app.use('/api/notices', require('./routes/noticeRoutes'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: `Route ${req.method} ${req.url} not found`
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!' 
  });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 Test API: http://localhost:${PORT}/api/test`);
});