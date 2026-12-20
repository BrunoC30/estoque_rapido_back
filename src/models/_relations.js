const { connection } =require("../config.js")
const Product = require("./ProductModel.js");
const StockBatch = require("./StockBatchModel.js");
const StockMovement = require("./StockMovement.js");

Product.hasMany(StockBatch, { foreignKey: "product_id", as: "batches" });
StockBatch.belongsTo(Product, { foreignKey: "product_id", as: "product" });

Product.hasMany(StockMovement, { foreignKey: "product_id", as: "movements" });
StockMovement.belongsTo(Product, { foreignKey: "product_id", as: "product" });

StockBatch.hasMany(StockMovement, { foreignKey: "batch_id", as: "movements" });
StockMovement.belongsTo(StockBatch, { foreignKey: "batch_id", as: "batch" });

module.exports = { connection, Product, StockBatch, StockMovement };