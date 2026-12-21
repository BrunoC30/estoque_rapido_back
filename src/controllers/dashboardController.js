const Product = require("../models/ProductModel.js");
const StockBatch = require("../models/StockBatchModel.js");
const StockMovement = require("../models/StockMovement.js");

class DashboardController {

    async totalEstoque(req, res) {
        try{
            const lotes = await StockBatch.findAll({raw:true});
            let total = 0;
            for(const item of lotes){
                total+=item.quantity
            }
            res.status(200).json({total:`${total} Produtos`});
        }catch(e){
            res.status(500).json({e:'Falha ao contar produtos'})
        }
    }
    async produtosAbaixo(req, res) {
        try{
            const [produtos, lotes] = await Promise.all([
                Product.findAll({
                    attributes: ["id", "name", "min_stock"],
                    raw: true,
                }),
                StockBatch.findAll({
                    attributes: ["product_id", "quantity"],
                    raw: true,
                }),
            ]);

            const estoquePorProduto = new Map();
            for (const lote of lotes) {
                const estoqueAtual = estoquePorProduto.get(lote.product_id) || 0;
                estoquePorProduto.set(lote.product_id, estoqueAtual + lote.quantity);
            }

            const produtosAbaixo = produtos
                .map((produto) => ({
                    ...produto,
                    current_stock: estoquePorProduto.get(produto.id) || 0,
                }))
                .filter((produto) => produto.current_stock < produto.min_stock);

            res.status(200).json({ produtosAbaixo });
        }catch(e){
            res.status(500).json({e:"Falha ao calcular estoque baixo"})
        }
    }
    async historicoMovimentacoes(req, res) {
        try {
            const historico = await StockMovement.findAll({
                include: [{
                    model: Product,
                    as: "product",
                    attributes: ["id", "name"],
                }],
                order: [["created_at", "DESC"]],
            });

            res.status(200).json({ historico });
        } catch (e) {
            res.status(500).json({ e: "Falha ao consultar histórico de movimentações" });
        }
    }
    async semaforoValidade(req, res) {
        function daysUntilExpiration(expiresAt) {
            const [y, m, d] = expiresAt.split("-").map(Number);
            const expUtc = Date.UTC(y, m - 1, d);

            const now = new Date();
            const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

            return Math.round((expUtc - todayUtc) / (1000 * 60 * 60 * 24));
        }

        function checarStatus(resultado) {
            let status = ''
            if (resultado > 7) {
                status = 'green';
            } else if (resultado < 0) {
                status = 'red'
            } else {
                status = "yellow"
            }
            return status
        }
        try{
        //array bruto com os lotes
        const lotes = await StockBatch.findAll({ attributes: ["id", "product_id", "expires_at", "quantity"], raw: true });
        const semaforo = {
            ok: { qtd: 0, prd_Ids: [] },
            prox: { qtd: 0, prd_Ids: [] },
            venc: { qtd: 0, prd_Ids: [] }
        }

        for (const obj of lotes) {
            let data_venc = obj.expires_at;
            let diferenca = daysUntilExpiration(data_venc);
            let corStatus = checarStatus(diferenca);

            if (corStatus == 'green') {
                semaforo.ok['qtd'] += obj.quantity; //conta quantos tem
                semaforo.ok['prd_Ids'].push(obj.product_id);

            } else if (corStatus == 'yellow') {
                semaforo.prox['qtd'] += obj.quantity; //conta quantos tem
                semaforo.prox['prd_Ids'].push(obj.product_id);

            } else {
                semaforo.venc['qtd'] += obj.quantity; //conta quantos tem
                semaforo.venc['prd_Ids'].push(obj.product_id);
            }
        }

        res.status(200).json({semaforo});
    }catch(e){
        res.status(500).json({e:"Falha ao calcular semaforo"})
    }
    }
}

module.exports = DashboardController;