const express = require('express');
const Complaint = require('../models/Complaint');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Get user's complaints (student)
router.get('/my-complaints', authMiddleware, async (req, res) => {
  try {
    const complaints = await Complaint.find({ user: req.user.id })
      .populate('user', 'name email rollNumber')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: complaints.length, complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get ALL complaints (admin only)
router.get('/all', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'warden') {
      return res.status(403).json({ success: false, message: 'Access denied. Admin only.' });
    }
    
    const complaints = await Complaint.find()
      .populate('user', 'name email rollNumber phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: complaints.length, complaints });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Create complaint (student only)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, description, category } = req.body;
    
    const complaint = new Complaint({
      user: req.user.id,
      title,
      description,
      category: category || 'other'
    });
    
    await complaint.save();
    res.status(201).json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update complaint status (admin only)
router.put('/:id/status', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'warden') {
      return res.status(403).json({ success: false, message: 'Access denied. Admin only.' });
    }
    
    const { status, resolution } = req.body;
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status, resolution, updatedAt: Date.now() },
      { new: true }
    );
    
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }
    
    res.json({ success: true, complaint });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;