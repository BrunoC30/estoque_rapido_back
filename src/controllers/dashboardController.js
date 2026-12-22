const Product = require("../models/ProductModel.js");
const StockBatch = require("../models/StockBatchModel.js");
const StockMovement = require("../models/StockMovement.js");
const { Op } = require("sequelize");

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
                    attributes: ["id", "name", "img_url"],
                }],
                order: [["created_at", "DESC"]],
                limit: 2,
            });

            res.status(200).json({ historico });
        } catch (e) {
            res.status(500).json({ e: "Falha ao consultar histórico de movimentações" });
        }
    }
    async historicoMovimentacoesMes(req, res) {
        try {
            const agora = new Date();
            const inicioDoMes = new Date(agora.getFullYear(), agora.getMonth(), 1);
            const inicioDoProximoMes = new Date(agora.getFullYear(), agora.getMonth() + 1, 1);
            const historico = await StockMovement.findAll({
                attributes: ["id", "type", "quantity", "unit_price", "created_at"],
                where: {
                    created_at: {
                        [Op.gte]: inicioDoMes,
                        [Op.lt]: inicioDoProximoMes,
                    },
                },
                include: [{
                    model: Product,
                    as: "product",
                    attributes: ["id", "name"],
                }],
                order: [["created_at", "DESC"]],
            });

            return res.status(200).json({ historico });
        } catch (error) {
            console.error("Erro ao consultar histórico mensal:", error);
            return res.status(500).json({ error: "Não foi possível consultar o histórico do mês." });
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
            const [lotes, produtos] = await Promise.all([
                StockBatch.findAll({
                    attributes: ["id", "product_id", "expires_at", "quantity"],
                    raw: true,
                }),
                Product.findAll({
                    attributes: ["id", "name"],
                    raw: true,
                }),
            ]);
            const nomePorProdutoId = new Map(produtos.map((produto) => [produto.id, produto.name]));
            const semaforo = {
                ok: { qtd: 0, prd_Ids: [], lotes: [] },
                prox: { qtd: 0, prd_Ids: [], lotes: [] },
                venc: { qtd: 0, prd_Ids: [], lotes: [] },
            };

            for (const lote of lotes) {
                if (!lote.expires_at) continue;

                const diasParaVencer = daysUntilExpiration(lote.expires_at);
                const status = checarStatus(diasParaVencer);
                const chave = status === "green" ? "ok" : status === "yellow" ? "prox" : "venc";
                semaforo[chave].qtd += lote.quantity;
                semaforo[chave].prd_Ids.push(lote.product_id);
                semaforo[chave].lotes.push({
                    ...lote,
                    product_name: nomePorProdutoId.get(lote.product_id) || "Produto",
                });
            }

            res.status(200).json({ semaforo });
        } catch (e) {
            console.error("Falha ao calcular semáforo:", e);
            res.status(500).json({ e: "Falha ao calcular semáforo" });
        }
    }
}

module.exports = DashboardController;