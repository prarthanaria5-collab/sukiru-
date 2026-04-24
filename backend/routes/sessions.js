const express = require('express');
const { Op } = require('sequelize');
const { Session, User, Skill, Transaction } = require('../models');
const auth = require('../middleware/auth');

const router = express.Router();

// POST /api/sessions - Book a session
router.post('/', auth, async (req, res) => {
  try {
    const { teacher_id, skill_id, scheduled_at, duration_minutes, notes } = req.body;
    const learner_id = req.user.id;

    if (teacher_id === learner_id) {
      return res.status(400).json({ message: 'You cannot book a session with yourself.' });
    }

    const duration = duration_minutes || 30;
    const credit_cost = Math.ceil(duration / 30) * 10;

    // Check learner has enough credits
    const learner = await User.findByPk(learner_id);
    if (learner.credits_balance < credit_cost) {
      return res.status(400).json({
        message: `Not enough credits. You need ${credit_cost} but have ${learner.credits_balance}.`
      });
    }

    // Deduct credits from learner
    learner.credits_balance -= credit_cost;
    await learner.save();

    // Create session
    const session = await Session.create({
      teacher_id,
      learner_id,
      skill_id,
      scheduled_at,
      duration_minutes: duration,
      credit_cost,
      status: 'confirmed',
      notes: notes || '',
      meeting_link: `https://meet.sukiru-intercambio.com/${Date.now()}`
    });

    // Record transaction for learner (spend)
    await Transaction.create({
      user_id: learner_id,
      amount: -credit_cost,
      type: 'spend',
      session_id: session.id,
      description: `Booked session for ${duration} minutes`
    });

    const fullSession = await Session.findByPk(session.id, {
      include: [
        { model: User, as: 'teacher', attributes: ['id', 'name', 'avatar_url'] },
        { model: User, as: 'learner', attributes: ['id', 'name', 'avatar_url'] },
        { model: Skill, as: 'skill' }
      ]
    });

    res.status(201).json({
      message: 'Session booked successfully!',
      session: fullSession,
      credits_remaining: learner.credits_balance
    });
  } catch (error) {
    console.error('Book session error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/sessions - Get user's sessions
router.get('/', auth, async (req, res) => {
  try {
    const { status, role } = req.query;
    const where = {};

    if (role === 'teacher') {
      where.teacher_id = req.user.id;
    } else if (role === 'learner') {
      where.learner_id = req.user.id;
    } else {
      where[Op.or] = [
        { teacher_id: req.user.id },
        { learner_id: req.user.id }
      ];
    }

    if (status) {
      where.status = status;
    }

    const sessions = await Session.findAll({
      where,
      include: [
        { model: User, as: 'teacher', attributes: ['id', 'name', 'avatar_url'] },
        { model: User, as: 'learner', attributes: ['id', 'name', 'avatar_url'] },
        { model: Skill, as: 'skill' }
      ],
      order: [['scheduled_at', 'DESC']]
    });

    res.json({ sessions });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// PUT /api/sessions/:id/complete - Complete a session
router.put('/:id/complete', auth, async (req, res) => {
  try {
    const session = await Session.findByPk(req.params.id);

    if (!session) {
      return res.status(404).json({ message: 'Session not found.' });
    }

    if (session.teacher_id !== req.user.id && session.learner_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    if (session.status !== 'confirmed') {
      return res.status(400).json({ message: 'Session is not in confirmed status.' });
    }

    session.status = 'completed';
    await session.save();

    // Credit the teacher
    const teacher = await User.findByPk(session.teacher_id);
    teacher.credits_balance += session.credit_cost;
    await teacher.save();

    // Record transaction for teacher (earn)
    await Transaction.create({
      user_id: session.teacher_id,
      amount: session.credit_cost,
      type: 'earn',
      session_id: session.id,
      description: `Earned for teaching ${session.duration_minutes} minute session`
    });

    res.json({
      message: 'Session completed! Credits transferred to teacher.',
      session
    });
  } catch (error) {
    console.error('Complete session error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// PUT /api/sessions/:id/cancel - Cancel a session
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const session = await Session.findByPk(req.params.id);

    if (!session) {
      return res.status(404).json({ message: 'Session not found.' });
    }

    if (session.learner_id !== req.user.id && session.teacher_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    if (session.status === 'completed' || session.status === 'cancelled') {
      return res.status(400).json({ message: 'Cannot cancel this session.' });
    }

    session.status = 'cancelled';
    await session.save();

    // Refund credits to learner
    const learner = await User.findByPk(session.learner_id);
    learner.credits_balance += session.credit_cost;
    await learner.save();

    // Record refund transaction
    await Transaction.create({
      user_id: session.learner_id,
      amount: session.credit_cost,
      type: 'bonus',
      session_id: session.id,
      description: 'Refund for cancelled session'
    });

    res.json({
      message: 'Session cancelled. Credits refunded.',
      session
    });
  } catch (error) {
    console.error('Cancel session error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
