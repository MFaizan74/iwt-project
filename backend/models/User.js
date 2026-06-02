const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  rollNumber: { type: String, required: true, unique: true },
  phone: { type: String, default: '' },
  roomNumber: { type: String, default: null },
  role: { type: String, enum: ['student', 'admin', 'warden'], default: 'student' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
