const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Character = sequelize.define('Character', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false
  },
  species: {
    type: DataTypes.STRING,
    allowNull: false
  },
  type: {
    type: DataTypes.STRING,
    allowNull: true
  },
  gender: {
    type: DataTypes.STRING,
    allowNull: false
  },
  origin: {
    type: DataTypes.JSON,
    allowNull: false
  },
  location: {
    type: DataTypes.JSON,
    allowNull: false
  },
  image: {
    type: DataTypes.STRING,
    allowNull: false
  },
  episode: {
    type: DataTypes.JSON,
    allowNull: false
  },
  url: {
    type: DataTypes.STRING,
    allowNull: false
  },
  created: {
    type: DataTypes.STRING,
    allowNull: false
  },
  isFavorite: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'characters',
  timestamps: true
});

module.exports = { Character };