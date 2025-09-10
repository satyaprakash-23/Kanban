module.exports = (sequelize, DataTypes) => {
  const Column = sequelize.define(
    "Column",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      title: { type: DataTypes.STRING, allowNull: false },
      parentBoardId: { type: DataTypes.UUID, field: "parent_board_id" },
      order: { type: DataTypes.INTEGER, allowNull: false },
    },
    {
      tableName: "columns",
      freezeTableName: true,
    }
  );

  Column.associate = (models) => {
    Column.belongsTo(models.Board, { foreignKey: "parentBoardId" });
    Column.hasMany(models.Card, { foreignKey: "parentColumnId" });
  };

  return Column;
};
