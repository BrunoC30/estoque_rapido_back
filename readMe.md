# Estoque Rápido - API

API do projeto **Estoque Rápido**, criada para ajudar no controle de produtos, entradas e saídas do estoque, lotes e datas de validade.

Neste projeto estamos usando Node.js com Express e organizando a aplicação no estilo MVC. O banco de dados PostgreSQL fica conectado com Sequelize e as imagens podem ser enviadas ao Cloudinary.

## Tecnologias

- Node.js
- Express
- PostgreSQL
- Sequelize
- Cloudinary
- Multer
- Dotenv
- CORS

## Como o projeto está organizado

```text
BackEnd/
├── src/
│   ├── config.js                
│   ├── app.js                   
│   ├── server.js                
│   ├── controllers/
│   ├── models/                  
│   ├── routes/                 
│   └── services/                
├── .env                         
├── .gitignore
├── package.json
└── package-lock.json
```

## Como preparar o projeto

### 1. Instale as dependências

Na pasta `BackEnd`, execute:

```bash
npm install
```

### 2. Configure o arquivo `.env`

Crie um arquivo `.env` dentro da pasta `BackEnd` com estas variáveis:

```env
HOST=localhost
PORT=8000
DATABASE_URL=sua_url_do_postgresql
CLOUDINARY_URL=sua_url_do_cloudinary
```

- `HOST`: endereço onde o servidor será iniciado.
- `PORT`: porta da API. Quando não informada, o projeto usa `8000`.
- `DATABASE_URL`: URL de conexão com PostgreSQL.
- `CLOUDINARY_URL`: URL fornecida pelo Cloudinary para enviar imagens.

### 3. Inicie a API

```bash
npm start
```

Por padrão, o servidor ficará disponível em:

```text
http://localhost:8000
```

Ao iniciar, o projeto tenta conectar ao banco e sincronizar as tabelas automaticamente.

## Principais entidades

### Produto

Representa o item vendido ou armazenado.

Campos principais:

- `barcode`: código do produto
- `name`: nome
- `category`: categoria
- `sale_price`: preço de venda
- `min_stock`: estoque mínimo
- `img_url`: endereço da imagem
- `cost_price`: preço de custo

### Lote

Representa uma quantidade específica de um produto e pode possuir uma data de validade.

Campos principais:

- `product_id`: produto associado
- `quantity`: quantidade disponível
- `expires_at`: validade do lote, ou `null`

### Movimentação

Registra entradas, vendas e perdas de estoque.

Campos principais:

- `product_id`: produto movimentado
- `batch_id`: lote movimentado
- `type`: `Entrada`, `Venda` ou `Perda`
- `quantity`: quantidade movimentada
- `unit_price`: valor unitário registrado

## Endpoints

Todas as rotas começam por:

```text
/api
```

## Produtos

Prefixo:

```text
/api/products
```

### Listar produtos

```http
GET /api/products
```

Filtros opcionais por nome e categoria:

```text
GET /api/products?nome=arroz
GET /api/products?categoria=Alimentos
```

### Buscar produto pelo código de barras

```http
GET /api/products/:id
```

Exemplo:

```http
GET /api/products/7891234567890
```

### Cadastrar produto

```http
POST /api/products
```

Essa rota aceita envio `multipart/form-data`.

Campos aceitos:

| Campo | Obrigatório | Descrição |
| --- | --- | --- |
| `barcode` | Sim | Código de barras |
| `name` | Sim | Nome do produto |
| `category` | Não | Categoria |
| `sale_price` | Sim | Preço de venda |
| `image` | Não | Arquivo de imagem, até 5 MB |

## Lotes

Prefixo:

```text
/api/batches
```

### Listar os lotes de um produto

```http
GET /api/batches/produto/:id
```

Exemplo:

```http
GET /api/batches/produto/1
```

Resposta:

```json
{
  "lotes": [
    {
      "id": 1,
      "expires_at": "2027-01-20",
      "quantity": 12
    }
  ]
}
```

> As rotas `GET /api/batches/validade` e `PUT /api/batches/:id` estão presentes na estrutura, mas ainda não possuem lógica completa.

## Movimentações

Prefixo:

```text
/api/movements
```

### Registrar entrada

```http
POST /api/movements/entrada
```

Corpo da requisição:

```json
{
  "product_id": 1,
  "quantity": 10,
  "expires_at": "2027-01-20"
}
```

Use `expires_at: null` para registrar um lote sem validade.

Ao registrar uma entrada:

- O sistema procura um lote com o mesmo produto e validade.
- Se encontrar, soma a quantidade.
- Se não encontrar, cria um novo lote.
- A movimentação é registrada como `Entrada`.

### Registrar venda

```http
POST /api/movements/saida
```

Corpo da requisição:

```json
{
  "product_id": 1,
  "quantity": 3,
  "expires_at": "2027-01-20"
}
```

O sistema não permite vender mais itens do que existem no lote informado.

## Dashboard

Prefixo:

```text
/api/dashboard
```

### Total de itens em estoque

```http
GET /api/dashboard/estoque-total
```

### Produtos abaixo do estoque mínimo

```http
GET /api/dashboard/produtos-abaixo
```

Compara o estoque atual com o campo `min_stock` de cada produto.

### Últimas movimentações

```http
GET /api/dashboard/historico-movimentacoes
```

Retorna as duas movimentações mais recentes.

### Movimentações do mês atual

```http
GET /api/dashboard/historico-mensal
```

### Semáforo de validade

```http
GET /api/dashboard/semaforo-validade
```

Os lotes são separados de acordo com os dias restantes:

- Verde: mais de 7 dias para vencer
- Amarelo: até 7 dias para vencer
- Vermelho: lote já vencido

## Relacionamentos

O projeto usa estes relacionamentos no Sequelize:

- Um produto pode ter vários lotes.
- Um produto pode ter várias movimentações.
- Um lote pertence a um produto.
- Uma movimentação pode estar ligada a um lote.

## Observações

- O banco usado é PostgreSQL.
- O cadastro de produto aceita imagem em `multipart/form-data` no campo `image`.
- A imagem é limitada a 5 MB.
- Entradas e vendas são processadas dentro de uma transação no banco.
- Algumas rotas do CRUD, como atualização e exclusão de produto, ainda estão em desenvolvimento.
