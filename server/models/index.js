const Sequelize = require("sequelize");
const sequelize = require("../db");

// Import models
const User = require("./User")(sequelize, Sequelize.DataTypes);
const Board = require("./Board")(sequelize, Sequelize.DataTypes);
const Column = require("./Column")(sequelize, Sequelize.DataTypes);
const Card = require("./Card")(sequelize, Sequelize.DataTypes);
const BoardCollaborator = require("./BoardCollaborator")(
  sequelize,
  Sequelize.DataTypes
);

// Collect all models in one object
const db = { sequelize, User, Board, Column, Card, BoardCollaborator };

// Run associations (each model gets the full list of models)
if (User.associate) User.associate(db);
if (Board.associate) Board.associate(db);
if (Column.associate) Column.associate(db);
if (Card.associate) Card.associate(db);
if (BoardCollaborator.associate) BoardCollaborator.associate(db);

module.exports = db;
