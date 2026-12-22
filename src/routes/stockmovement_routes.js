const express = require("express");
const StockMovementController = require("../controllers/stockMovement");

const router = express.Router();
const stockMovementController = new StockMovementController();

router.post("/entrada", stockMovementController.registrarEntrada);
router.post("/saida", stockMovementController.registrarVenda);

module.exports = router;
