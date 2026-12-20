const movementModel = require('../models/StockMovement');
const StockBatch = require('../models/StockBatchModel');
const Product = require('../models/ProductModel');

function createHttpError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function registrarMovimento(req, res, type) {
    const body = req.body || {};
    const productId = Number(body.product_id);
    const quantity = Number(body.quantity);

    if (!Number.isInteger(productId) || productId <= 0) {
        return res.status(400).json({ error: 'Produto inválido.' });
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({ error: 'A quantidade deve ser um inteiro maior que zero.' });
    }
    if (!Object.prototype.hasOwnProperty.call(body, 'expires_at')) {
        return res.status(400).json({ error: 'Informe a validade do lote ou marque "Sem validade".' });
    }

    const expiresAt = body.expires_at;
    if (expiresAt !== null) {
        if (typeof expiresAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) {
            return res.status(400).json({ error: 'A validade informada é inválida.' });
        }
        const parsedDate = new Date(`${expiresAt}T00:00:00.000Z`);
        if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== expiresAt) {
            return res.status(400).json({ error: 'A validade informada é inválida.' });
        }
    }

    try {
        const result = await movementModel.sequelize.transaction(async (transaction) => {
            const product = await Product.findByPk(productId, { transaction });
            if (!product) {
                throw createHttpError(404, 'Produto não encontrado.');
            }

            const batch = await StockBatch.findOne({
                where: { product_id: productId, expires_at: expiresAt },
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            let savedBatch = batch;
            if (type === 'Entrada') {
                if (savedBatch) {
                    savedBatch.quantity += quantity;
                    await savedBatch.save({ transaction });
                } else {
                    savedBatch = await StockBatch.create({
                        product_id: productId,
                        quantity,
                        expires_at: expiresAt,
                    }, { transaction });
                }
            } else {
                if (!savedBatch || savedBatch.quantity < quantity) {
                    throw createHttpError(409, 'Estoque insuficiente para o lote com essa validade.');
                }
                savedBatch.quantity -= quantity;
                await savedBatch.save({ transaction });
            }

            const unitPrice = type === 'Entrada'
                ? (product.cost_price ?? product.sale_price)
                : product.sale_price;
            const movement = await movementModel.create({
                product_id: productId,
                batch_id: savedBatch.id,
                type,
                quantity,
                unit_price: unitPrice,
            }, { transaction });

            return { movement, batch: savedBatch };
        });

        return res.status(201).json(result);
    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({ error: error.message });
        }
        console.error('Erro ao registrar movimentação:', error);
        return res.status(500).json({ error: 'Não foi possível registrar a movimentação.' });
    }
}

class MovementController  {

    async registrarEntrada(req,res){
        return registrarMovimento(req, res, 'Entrada');
    }
    async registrarVenda(req,res){
        return registrarMovimento(req, res, 'Venda');
    }
}

module.exports = MovementController;