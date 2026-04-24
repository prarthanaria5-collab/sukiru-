const express = require('express');
const { User, UserSkill, Skill, Availability, Review, Session } = require('../models');
const auth = require('../middleware/auth');

const router = express.Router();

// GET /api/users/profile - Get current user profile with skills
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash'] },
      include: [
        {
          model: UserSkill,
          as: 'userSkills',
          include: [{ model: Skill }]
        },
        {
          model: Availability,
          as: 'availabilities'
        },
        {
          model: Review,
          as: 'receivedReviews',
          include: [{ model: User, as: 'reviewer', attributes: ['id', 'name', 'avatar_url'] }]
        }
      ]
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Calculate average rating
    const reviews = user.receivedReviews || [];
    const avgRating = reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

    // Count completed sessions
    const teachCount = await Session.count({
      where: { teacher_id: user.id, status: 'completed' }
    });
    const learnCount = await Session.count({
      where: { learner_id: user.id, status: 'completed' }
    });

    res.json({
      user,
      stats: {
        avgRating: parseFloat(avgRating),
        totalReviews: reviews.length,
        sessionsTaught: teachCount,
        sessionsLearned: learnCount
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/users/:id - Get user profile by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password_hash'] },
      include: [
        {
          model: UserSkill,
          as: 'userSkills',
          include: [{ model: Skill }]
        },
        {
          model: Availability,
          as: 'availabilities'
        },
        {
          model: Review,
          as: 'receivedReviews',
          include: [{ model: User, as: 'reviewer', attributes: ['id', 'name', 'avatar_url'] }]
        }
      ]
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const reviews = user.receivedReviews || [];
    const avgRating = reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

    const teachCount = await Session.count({
      where: { teacher_id: user.id, status: 'completed' }
    });

    res.json({
      user,
      stats: {
        avgRating: parseFloat(avgRating),
        totalReviews: reviews.length,
        sessionsTaught: teachCount
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// PUT /api/users/profile - Update profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, bio, avatar_url } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (avatar_url !== undefined) user.avatar_url = avatar_url;

    await user.save();

    res.json({
      message: 'Profile updated.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        avatar_url: user.avatar_url,
        credits_balance: user.credits_balance
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/users/skills - Add a skill to user
router.post('/skills', auth, async (req, res) => {
  try {
    const { skill_id, type, proficiency_level } = req.body;

    if (!skill_id || !type) {
      return res.status(400).json({ message: 'skill_id and type are required.' });
    }

    // Check if already exists
    const existing = await UserSkill.findOne({
      where: { user_id: req.user.id, skill_id, type }
    });

    if (existing) {
      return res.status(400).json({ message: 'Skill already added.' });
    }

    const userSkill = await UserSkill.create({
      user_id: req.user.id,
      skill_id,
      type,
      proficiency_level: proficiency_level || 'intermediate'
    });

    const skill = await Skill.findByPk(skill_id);

    res.status(201).json({ userSkill, skill });
  } catch (error) {
    console.error('Add skill error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// DELETE /api/users/skills/:id - Remove a user skill
router.delete('/skills/:id', auth, async (req, res) => {
  try {
    const userSkill = await UserSkill.findOne({
      where: { id: req.params.id, user_id: req.user.id }
    });

    if (!userSkill) {
      return res.status(404).json({ message: 'Skill not found.' });
    }

    await userSkill.destroy();
    res.json({ message: 'Skill removed.' });
  } catch (error) {
    console.error('Remove skill error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/users/availability - Set availability
router.post('/availability', auth, async (req, res) => {
  try {
    const { availabilities } = req.body; // Array of { day_of_week, start_time, end_time }

    // Delete existing
    await Availability.destroy({ where: { user_id: req.user.id } });

    // Create new
    const created = await Promise.all(
      availabilities.map(a =>
        Availability.create({
          user_id: req.user.id,
          day_of_week: a.day_of_week,
          start_time: a.start_time,
          end_time: a.end_time
        })
      )
    );

    res.json({ message: 'Availability updated.', availabilities: created });
  } catch (error) {
    console.error('Availability error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/users/transactions - Get credit history
router.get('/transactions/history', auth, async (req, res) => {
  try {
    const { Transaction } = require('../models');
    const transactions = await Transaction.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      limit: 50
    });
    res.json({ transactions });
  } catch (error) {
    console.error('Transactions error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST /api/users/quiz-reward - Reward credits for completing a quiz
router.post('/quiz-reward', auth, async (req, res) => {
  try {
    const { correctAnswers } = req.body;
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const rewardAmount = parseFloat((correctAnswers * 0.5).toFixed(2));
    user.credits_balance += rewardAmount;
    await user.save();

    res.json({ 
      message: `Success! You earned ${rewardAmount} credits for ${correctAnswers} correct answers.`, 
      newBalance: user.credits_balance 
    });
  } catch (error) {
    console.error('Quiz reward error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
