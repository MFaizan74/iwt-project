const express = require('express');
const Booking = require('../models/Booking');
const Room = require('../models/Room');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Get user's bookings
router.get('/my-bookings', authMiddleware, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('room')
      .populate('user', 'name email rollNumber phone')
      .sort({ bookingDate: -1 });
    res.json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get pending bookings (admin only)
router.get('/pending', authMiddleware, async (req, res) => {
  try {
    if (req.user.role === 'student') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    const bookings = await Booking.find({ status: 'pending' })
      .populate('room')
      .populate('user', 'name email rollNumber phone');
    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get all bookings (admin only)
router.get('/all', authMiddleware, async (req, res) => {
  try {
    if (req.user.role === 'student') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    const bookings = await Booking.find()
      .populate('room')
      .populate('user', 'name email rollNumber phone')
      .sort({ bookingDate: -1 });
    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create booking (student only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ success: false, message: 'Only students can book rooms' });
    }

    const { roomId, checkInDate, checkOutDate, duration, totalAmount } = req.body;
    
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }
    
    if (!room.isAvailable) {
      return res.status(400).json({ success: false, message: 'Room is not available' });
    }
    
    const booking = new Booking({
      user: req.user.id,
      room: roomId,
      checkInDate,
      checkOutDate,
      duration,
      totalAmount,
      status: 'pending'
    });
    
    await booking.save();
    res.status(201).json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Accept booking (admin only)
router.put('/:id/accept', authMiddleware, async (req, res) => {
  try {
    if (req.user.role === 'student') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.status = 'confirmed';
    await booking.save();

    // Update room availability
    const room = await Room.findById(booking.room);
    room.currentOccupancy += 1;
    if (room.currentOccupancy >= room.capacity) {
      room.isAvailable = false;
    }
    await room.save();

    // Update user's room number
    const user = await User.findById(booking.user);
    user.roomNumber = room.roomNumber;
    await user.save();

    res.json({ success: true, message: 'Booking accepted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Reject booking (admin only)
router.put('/:id/reject', authMiddleware, async (req, res) => {
  try {
    if (req.user.role === 'student') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    booking.status = 'rejected';
    booking.rejectionReason = reason;
    await booking.save();

    res.json({ success: true, message: 'Booking rejected' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ========== CANCEL BOOKING ROUTE (ADD THIS) ==========
router.put('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    
    // Check if user owns this booking or is admin
    if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }
    
    // Check if booking can be cancelled (only pending or confirmed)
    if (booking.status !== 'pending' && booking.status !== 'confirmed') {
      return res.status(400).json({ success: false, message: 'Booking cannot be cancelled' });
    }
    
    // If confirmed, release the room
    if (booking.status === 'confirmed') {
      const room = await Room.findById(booking.room);
      if (room) {
        room.currentOccupancy = Math.max(0, room.currentOccupancy - 1);
        room.isAvailable = true;
        await room.save();
        
        // Remove room number from user
        const user = await User.findById(booking.user);
        if (user) {
          user.roomNumber = null;
          await user.save();
        }
      }
    }
    
    booking.status = 'cancelled';
    booking.cancellationReason = reason || 'User cancelled';
    await booking.save();
    
    res.json({ success: true, message: 'Booking cancelled successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;