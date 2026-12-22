const StockBatch = require('../models/StockBatchModel')

class BatchController  {

    async listarLotesID(req, res) {
        const productId = Number(req.params.id);
        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({ error: "Identificador de produto inválido." });
        }

        try {
            const lotes = await StockBatch.findAll({
                where: { product_id: productId },
                attributes: ["id", "expires_at", "quantity"],
                order: [["expires_at", "ASC"], ["id", "ASC"]],
            });

            return res.status(200).json({ lotes });
        } catch (error) {
            console.error("Erro ao consultar lotes do produto:", error);
            return res.status(500).json({ error: "Não foi possível consultar os lotes do produto." });
        }
    }
    async checarValidade(req,res){
        
    }
    async atualizarLoteID(req,res){

    }
}

module.exports = BatchController;