const { sequelize } = require('../config/database');
const { Character } = require('./Character');
const { Comment } = require('./Comment');

Character.hasMany(Comment, {
  foreignKey: 'characterId',
  as: 'comments'
});

Comment.belongsTo(Character, {
  foreignKey: 'characterId',
  as: 'character'
});

module.exports = {
  sequelize,
  Character,
  Comment
};