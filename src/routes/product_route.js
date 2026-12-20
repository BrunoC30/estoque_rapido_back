const express = require("express");
const multer = require("multer");
const ProductController = require("../controllers/productController");

const router = express.Router();
const productController = new ProductController();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
});

function receberImagem(req, res, next) {
    upload.single("image")(req, res, (error) => {
        if (error) {
            return res.status(400).json({ error: error.message });
        }
        next();
    });
}

router.post("/", receberImagem, productController.cadastrar);
router.get("/", productController.obterTodos);
router.get("/:id", productController.obterProdutoId);
router.put("/:id", productController.atualizar);
router.delete("/:id", productController.excluir);

module.exports = router;