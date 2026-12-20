const express = require("express");
const DashboardController = require("../controllers/dashboardController");

const router = express.Router();
const dash = new DashboardController();

router.get("/estoque-total", dash.totalEstoque);
router.get("/produtos-abaixo", dash.produtosAbaixo);
router.get("/semaforo-validade", dash.semaforoValidade);

module.exports = router;