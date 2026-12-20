require('dotenv').config();
const app = require('./app');
const {conectarBanco,sincronizarBanco} = require('./config')
const {connection, Product, StockBatch, StockMovement } = require('./models/_relations')


let host =process.env.HOST;
let porta = process.env.PORT || 8000;

app.listen(porta,host,()=>{
    console.log(`servidor ${host} rodando na porta ${porta}`);
    conectarBanco();
    sincronizarBanco();
})

