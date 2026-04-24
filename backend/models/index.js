const sequelize = require('../config/database');
const User = require('./User');
const Skill = require('./Skill');
const UserSkill = require('./UserSkill');
const Session = require('./Session');
const Transaction = require('./Transaction');
const Review = require('./Review');
const Availability = require('./Availability');

// User <-> Skill (many-to-many through UserSkill)
User.belongsToMany(Skill, { through: UserSkill, foreignKey: 'user_id', otherKey: 'skill_id', as: 'skills' });
Skill.belongsToMany(User, { through: UserSkill, foreignKey: 'skill_id', otherKey: 'user_id', as: 'users' });

// UserSkill associations
User.hasMany(UserSkill, { foreignKey: 'user_id', as: 'userSkills' });
UserSkill.belongsTo(User, { foreignKey: 'user_id' });
Skill.hasMany(UserSkill, { foreignKey: 'skill_id', as: 'skillUsers' });
UserSkill.belongsTo(Skill, { foreignKey: 'skill_id' });

// Session associations
User.hasMany(Session, { foreignKey: 'teacher_id', as: 'teachingSessions' });
User.hasMany(Session, { foreignKey: 'learner_id', as: 'learningSessions' });
Session.belongsTo(User, { foreignKey: 'teacher_id', as: 'teacher' });
Session.belongsTo(User, { foreignKey: 'learner_id', as: 'learner' });
Session.belongsTo(Skill, { foreignKey: 'skill_id', as: 'skill' });

// Transaction associations
User.hasMany(Transaction, { foreignKey: 'user_id', as: 'transactions' });
Transaction.belongsTo(User, { foreignKey: 'user_id' });
Transaction.belongsTo(Session, { foreignKey: 'session_id', as: 'session' });

// Review associations
Session.hasMany(Review, { foreignKey: 'session_id', as: 'reviews' });
Review.belongsTo(Session, { foreignKey: 'session_id' });
Review.belongsTo(User, { foreignKey: 'reviewer_id', as: 'reviewer' });
Review.belongsTo(User, { foreignKey: 'reviewee_id', as: 'reviewee' });
User.hasMany(Review, { foreignKey: 'reviewee_id', as: 'receivedReviews' });

// Availability associations
User.hasMany(Availability, { foreignKey: 'user_id', as: 'availabilities' });
Availability.belongsTo(User, { foreignKey: 'user_id' });

module.exports = {
  sequelize,
  User,
  Skill,
  UserSkill,
  Session,
  Transaction,
  Review,
  Availability
};
