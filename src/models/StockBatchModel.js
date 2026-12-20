const { DataTypes, Model } = require("sequelize");
const { connection } = require("../config.js");

class StockBatch extends Model {}

StockBatch.init(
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
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    expires_at: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
  },
  {
    sequelize:connection,
    tableName: "stock_batche",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  }
);

module.exports = StockBatch;