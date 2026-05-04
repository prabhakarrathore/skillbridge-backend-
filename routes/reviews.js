const express = require('express');
const Review = require('../models/Review');
const User = require('../models/User');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

// Get reviews for a teacher
router.get('/teacher/:teacherId', async (req, res) => {
  try {
    const reviews = await Review.find({ teacherId: req.params.teacherId }).populate('learnerId', 'name').sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create a review
router.post('/', auth, async (req, res) => {
  try {
    const { teacherId, rating, comment } = req.body;
    
    if (req.user.role === 'teacher') {
      return res.status(403).json({ message: 'Teachers cannot leave reviews' });
    }

    const review = new Review({
      learnerId: req.user.id,
      teacherId,
      rating: Number(rating),
      comment
    });
    await review.save();

    // Update teacher's average rating
    const allReviews = await Review.find({ teacherId });
    const avgRating = allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length;
    
    await User.findByIdAndUpdate(teacherId, { rating: avgRating.toFixed(1) });

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
