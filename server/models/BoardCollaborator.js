module.exports = (sequelize, DataTypes) => {
  const BoardCollaborator = sequelize.define(
    "BoardCollaborator",
    {
      boardId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "boards", key: "id" },
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
      },
      role: {
        type: DataTypes.STRING,
        defaultValue: "editor", // options: editor, viewer
      },
    },
    {
      tableName: "board_collaborators",
      freezeTableName: true,
      timestamps: false, // no createdAt / updatedAt needed
      underscored: true, 
    }
  );

  BoardCollaborator.associate = (models) => {
    // optional: define associations if needed
    BoardCollaborator.belongsTo(models.Board, { foreignKey: "boardId" });
    BoardCollaborator.belongsTo(models.User, { foreignKey: "userId" });
  };

  return BoardCollaborator;
};
