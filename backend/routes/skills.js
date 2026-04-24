const express = require('express');
const { Op } = require('sequelize');
const { Skill, UserSkill, User, Review, Session } = require('../models');

const router = express.Router();

// GET /api/skills - Get all skills with optional search & category filter
router.get('/', async (req, res) => {
  try {
    const { search, category } = req.query;
    const where = {};

    if (search) {
      where.name = { [Op.like]: `%${search}%` };
    }
    if (category) {
      where.category = category;
    }

    const skills = await Skill.findAll({
      where,
      order: [['category', 'ASC'], ['name', 'ASC']]
    });

    res.json({ skills });
  } catch (error) {
    console.error('Get skills error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/skills/categories - Get all categories
router.get('/categories', async (req, res) => {
  try {
    const skills = await Skill.findAll({
      attributes: ['category'],
      group: ['category'],
      order: [['category', 'ASC']]
    });
    const categories = skills.map(s => s.category);
    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// GET /api/skills/:id/teachers - Get teachers for a skill
router.get('/:id/teachers', async (req, res) => {
  try {
    const skill = await Skill.findByPk(req.params.id);
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found.' });
    }

    const teachers = await UserSkill.findAll({
      where: { skill_id: req.params.id, type: 'teach' },
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email', 'bio', 'avatar_url', 'credits_balance']
        }
      ]
    });

    // Get ratings for each teacher
    const teachersWithRating = await Promise.all(
      teachers.map(async (t) => {
        const reviews = await Review.findAll({
          where: { reviewee_id: t.User.id }
        });
        const avgRating = reviews.length > 0
          ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
          : 0;
        const sessionCount = await Session.count({
          where: { teacher_id: t.User.id, status: 'completed' }
        });

        return {
          ...t.User.toJSON(),
          proficiency_level: t.proficiency_level,
          demo_video_url: t.demo_video_url,
          avgRating: parseFloat(avgRating),
          totalReviews: reviews.length,
          sessionsTaught: sessionCount
        };
      })
    );

    res.json({ skill, teachers: teachersWithRating });
  } catch (error) {
    console.error('Get teachers error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
