const express = require("express");
const StockBatchController = require("../controllers/stockBatchController");

const router = express.Router();
const stockBatchController = new StockBatchController();

router.get("/produto/:id", stockBatchController.listarLotesID);
router.get("/validade", stockBatchController.checarValidade);
router.put("/:id", stockBatchController.atualizarLoteID);

module.exports = router;