module.exports = (sequelize, DataTypes) => {
  const Card = sequelize.define(
    "Card",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      title: { type: DataTypes.STRING, allowNull: false },
      description: { type: DataTypes.TEXT },
      parentColumnId: { type: DataTypes.UUID, field: "parent_column_id" },
      assigneeId: { type: DataTypes.UUID, field: "assignee_id" },
      labels: { type: DataTypes.ARRAY(DataTypes.STRING) },
      dueDate: { type: DataTypes.DATE, field: "due_date" },
      order: { type: DataTypes.INTEGER, allowNull: false },
    },
    {
      tableName: "cards",
      freezeTableName: true,
    }
  );

  Card.associate = (models) => {
    Card.belongsTo(models.Column, { foreignKey: "parentColumnId" });
    Card.belongsTo(models.User, { foreignKey: "assigneeId" });
  };

  return Card;
};
