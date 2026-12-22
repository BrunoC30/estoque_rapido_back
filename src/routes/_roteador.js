const express = require('express');

const roteador = express.Router();

const productRouter = require("./product_route");
const stockBatchRouter = require("./stockBatch_route");
const stockMovementRouter = require("./stockmovement_routes");
const dashboardRouter = require("./dashboard_route");

roteador.use("/products", productRouter);
roteador.use("/batches", stockBatchRouter);
roteador.use("/movements", stockMovementRouter);
roteador.use("/dashboard", dashboardRouter);

module.exports = roteador;