const express = require('express');
const { Review, Session, User, Transaction } = require('../models');
const auth = require('../middleware/auth');

const router = express.Router();

// POST /api/reviews - Create a review
router.post('/', auth, async (req, res) => {
  try {
    const { session_id, rating, comment } = req.body;

    if (!session_id || !rating) {
      return res.status(400).json({ message: 'session_id and rating are required.' });
    }

    const session = await Session.findByPk(session_id);
    if (!session) {
      return res.status(404).json({ message: 'Session not found.' });
    }

    if (session.status !== 'completed') {
      return res.status(400).json({ message: 'Can only review completed sessions.' });
    }

    // Determine who is being reviewed
    let reviewee_id;
    if (req.user.id === session.learner_id) {
      reviewee_id = session.teacher_id; // Learner reviews teacher
    } else if (req.user.id === session.teacher_id) {
      reviewee_id = session.learner_id; // Teacher reviews learner
    } else {
      return res.status(403).json({ message: 'You are not part of this session.' });
    }

    // Check if already reviewed
    const existing = await Review.findOne({
      where: { session_id, reviewer_id: req.user.id }
    });
    if (existing) {
      return res.status(400).json({ message: 'You already reviewed this session.' });
    }

    const review = await Review.create({
      session_id,
      reviewer_id: req.user.id,
      reviewee_id,
      rating,
      comment: comment || ''
    });

    // Bonus credits for 5-star reviews
    if (rating === 5) {
      const reviewee = await User.findByPk(reviewee_id);
      reviewee.credits_balance += 2;
      await reviewee.save();

      await Transaction.create({
        user_id: reviewee_id,
        amount: 2,
        type: 'bonus',
        session_id,
        description: 'Bonus for receiving a 5-star review!'
      });
    }

    res.status(201).json({ message: 'Review submitted!', review });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/reviews/user/:id - Get reviews for a user
router.get('/user/:id', async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { reviewee_id: req.params.id },
      include: [
        { model: User, as: 'reviewer', attributes: ['id', 'name', 'avatar_url'] },
        { model: Session, include: [{ model: require('../models').Skill, as: 'skill' }] }
      ],
      order: [['created_at', 'DESC']]
    });

    const avgRating = reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

    res.json({
      reviews,
      avgRating: parseFloat(avgRating),
      totalReviews: reviews.length
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
