const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  floor: { type: Number, required: true },
  type: { type: String, enum: ['single', 'double', 'triple', 'dorm'], required: true },
  capacity: { type: Number, required: true },
  currentOccupancy: { type: Number, default: 0 },
  pricePerMonth: { type: Number, required: true },
  amenities: [String],
  isAvailable: { type: Boolean, default: true },
  description: { type: String, default: '' }
});

module.exports = mongoose.model('Room', RoomSchema);
