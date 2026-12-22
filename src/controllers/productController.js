const { Op } = require('sequelize');
const produtoModel = require('../models/ProductModel');
const uploadBufferToCloudinary = require('../services/cloudnary');
//ESTE vai ser responsável pelo CRUD de tipo de produto

class ProductController {

    async cadastrar(req,res){
        const { barcode, name, category, sale_price } = req.body;
        if (!barcode || !name || !sale_price) {
            return res.status(400).json({ error: "Código, nome e valor são obrigatórios." });
        }

        try {
            const productData = {
                barcode,
                name,
                category: category || null,
                sale_price,
            };

            if (req.file) {
                const image = await uploadBufferToCloudinary(req.file.buffer);
                productData.img_url = image.secure_url;
            }

            const product = await produtoModel.create(productData);
            return res.status(201).json(product);
        } catch (error) {
            console.error("Erro ao cadastrar produto:", error);
            const status = error.name === "SequelizeUniqueConstraintError" ? 409 : 500;
            const message = status === 409
                ? "Já existe um produto com esse código."
                : "Não foi possível cadastrar o produto.";
            return res.status(status).json({ error: message });
        }
    }
    async obterTodos(req, res) {
        try {
            const { nome, categoria } = req.query;
            const where = {};

            if (nome) {
                where.name = { [Op.iLike]: `%${nome}%` };
            }

            if (categoria) {
                where.category = categoria;
            }

            const produtos = await produtoModel.findAll({
                where,
                order: [["name", "ASC"]],
            });

            return res.status(200).json(produtos);
        } catch (error) {
            console.error("Erro ao consultar produtos:", error);
            return res.status(500).json({ error: "Não foi possível consultar os produtos." });
        }
    }
    async obterProdutoId(req,res){
         try{
            const codeSearch = req.params.id;
            const resposta = await produtoModel.findOne({
                where:{"barcode":codeSearch},raw:true
            })

            if(resposta!==null){
                console.log(resposta);
                return res.status(200).json(resposta)
            }else{
               return res.status(404).json({res:"Produto não encontrado"})
            }
         }catch(e){
           return res.status(500).json("Falha ao consultar produto")
         }
    }
    async atualizar(req,res){

    }
    async excluir(req,res){

    }
}

module.exports = ProductController;