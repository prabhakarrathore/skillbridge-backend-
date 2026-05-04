const express = require('express');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

// Create booking
router.post('/', auth, async (req, res) => {
  try {
    const { teacherId, date, time } = req.body;
    const booking = new Booking({
      learnerId: req.user.id,
      teacherId,
      date,
      time,
      status: 'pending'
    });
    await booking.save();

    // Create Notifications
    await new Notification({
      userId: req.user.id,
      message: `You successfully requested a session for ${date} at ${time}. Waiting for teacher confirmation.`
    }).save();

    await new Notification({
      userId: teacherId,
      message: `New session request received for ${date} at ${time}. Check your dashboard.`
    }).save();

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user bookings (learner or teacher)
router.get('/', auth, async (req, res) => {
  try {
    const { role, id } = req.user;
    let bookings;
    
    if (role === 'learner') {
      bookings = await Booking.find({ learnerId: id }).populate('teacherId', 'name email price skills');
    } else {
      bookings = await Booking.find({ teacherId: id }).populate('learnerId', 'name email');
    }
    
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update booking status or payment
router.put('/:id', auth, async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    
    if (status) booking.status = status;
    if (paymentStatus) booking.paymentStatus = paymentStatus;
    
    await booking.save();
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
