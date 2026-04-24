const express = require('express');
const { User, Review, Session } = require('../models');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'bio', 'avatar_url', 'credits_balance']
    });

    const leaderboard = await Promise.all(
      users.map(async (user) => {
        const sessionsTaught = await Session.count({
          where: { teacher_id: user.id, status: 'completed' }
        });
        if (sessionsTaught === 0) return null;

        const reviews = await Review.findAll({ where: { reviewee_id: user.id } });
        const avgRating = reviews.length > 0
          ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : 0;

        return {
          ...user.toJSON(), sessionsTaught,
          avgRating: parseFloat(avgRating), totalReviews: reviews.length,
          score: (sessionsTaught * 10) + (parseFloat(avgRating) * 20)
        };
      })
    );

    res.json({ leaderboard: leaderboard.filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 20) });
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
