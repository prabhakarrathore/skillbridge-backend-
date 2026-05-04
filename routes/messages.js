const express = require('express');
const Message = require('../models/Message');
const User = require('../models/User');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

// Get all users I have chatted with (Chat Inbox)
router.get('/inbox/users', auth, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [{ senderId: req.user.id }, { receiverId: req.user.id }]
    });
    
    // Extract unique user IDs
    const userIds = new Set();
    messages.forEach(m => {
      if (m.senderId.toString() !== req.user.id) userIds.add(m.senderId.toString());
      if (m.receiverId.toString() !== req.user.id) userIds.add(m.receiverId.toString());
    });

    const users = await User.find({ _id: { $in: Array.from(userIds) } }).select('name role');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get conversation with a specific user
router.get('/:otherUserId', auth, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { senderId: req.user.id, receiverId: req.params.otherUserId },
        { senderId: req.params.otherUserId, receiverId: req.user.id }
      ]
    }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Send a message
router.post('/', auth, async (req, res) => {
  try {
    const { receiverId, text } = req.body;
    const message = new Message({
      senderId: req.user.id,
      receiverId,
      text
    });
    await message.save();
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});



module.exports = router;
