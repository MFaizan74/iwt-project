const express = require('express');
const Notice = require('../models/Notice');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const notices = await Notice.find({ isActive: true })
      .sort({ priority: -1, createdAt: -1 });
    res.json({ success: true, count: notices.length, notices });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role === 'student') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    
    const user = await User.findById(req.user.id);
    const { title, content, priority, expiresAt } = req.body;
    
    const notice = new Notice({
      title,
      content,
      postedBy: req.user.id,
      postedByName: user.name,
      priority: priority || 'medium',
      expiresAt: expiresAt || null
    });
    
    await notice.save();
    res.status(201).json({ success: true, notice });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
