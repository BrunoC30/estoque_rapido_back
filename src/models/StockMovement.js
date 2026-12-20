const { DataTypes, Model } = require("sequelize");
const { connection } = require("../config.js");

class StockMovement extends Model {}

StockMovement.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'product',
        key: "id",
      },
    },
    batch_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "stock_batche",
        key: "id",
      },
    },
    type: {
      type: DataTypes.ENUM("Entrada", "Venda", "Saida"),
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    unit_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
  },
  {
    sequelize:connection,
    tableName: "stock_movement",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  }
);

module.exports = StockMovement
