const {Sequelize} = require("sequelize");
require('dotenv').config();

const connection = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  logging: false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
});


async function conectarBanco() {
  try {
    await connection.authenticate();
    console.log("Sequelize ligado ao Neon com sucesso.");
  } catch (erro) {
    console.error("Erro ao ligar ao Neon:", erro);
    process.exit(1);
  }
}

async function sincronizarBanco(){
  try{
     await connection.sync({alter:true});
     console.log("Banco Sincronizado")
  }catch(e){
    console.error("Falha ao sincronizar o banco\n",e)
  }
}

module.exports = {connection,conectarBanco,sincronizarBanco};