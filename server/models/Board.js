module.exports = (sequelize, DataTypes) => {
  const Board = sequelize.define(
    "Board",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      title: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT },
      ownerId: { type: DataTypes.UUID, field: "owner_id" },
      columnSequence: { type: DataTypes.ARRAY(DataTypes.UUID), field: "column_sequence" },
    },
    {
      tableName: "boards",
      freezeTableName: true,
    }
  );

  Board.associate = (models) => {
    Board.belongsTo(models.User, { foreignKey: "ownerId" });
    Board.belongsToMany(models.User, {
      through: models.BoardCollaborator,
      foreignKey: "boardId",
    });
    Board.hasMany(models.Column, { foreignKey: "parentBoardId" });
  };

  return Board;
};
