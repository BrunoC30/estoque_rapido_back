const express = require("express");
const ProductController = require("../controllers/productController");

const router = express.Router();
const productController = new ProductController();

router.post("/", productController.cadastrar);
router.get("/", productController.obterTodos);
router.get("/:id", productController.obterProdutoId);
router.put("/:id", productController.atualizar);
router.delete("/:id", productController.excluir);

module.exports = router;