const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserSkill = sequelize.define('UserSkill', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  skill_id: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('teach', 'learn'),
    allowNull: false
  },
  proficiency_level: {
    type: DataTypes.ENUM('beginner', 'intermediate', 'advanced', 'expert'),
    defaultValue: 'intermediate'
  },
  demo_video_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
    defaultValue: ''
  }
}, {
  tableName: 'user_skills',
  timestamps: true,
  underscored: true
});

module.exports = UserSkill;
