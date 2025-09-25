# 🏗️ Arquitetura Técnica: Sistema Híbrido MySQL + MongoDB

## 1. Arquitetura Geral do Sistema

### 1.1 Diagrama de Arquitetura

```mermaid
graph TD
    A[React Frontend] --> B[Next.js API Layer]
    B --> C[Cache Manager]
    C --> D{Cache Strategy}
    
    D -->|Hit| E[MongoDB Cache]
    D -->|Miss| F[MySQL vw_dprodutos]
    
    F --> G[Data Processing]
    G --> H[Async Sync]
    H --> E
    
    subgraph "Frontend Layer"
        A
        I[React Query]
        J[TanStack Table]
        K[UI Components]
    end
    
    subgraph "API Layer"
        B
        L[produtos-mongodb/route.ts]
        M[Cache Middleware]
        N[Error Handling]
    end
    
    subgraph "Data Layer"
        E
        F
        O[Prisma ORM]
        P[MongoDB Driver]
    end
    
    subgraph "Cache Layer"
        Q[Memory Cache - Node.js]
        R[MongoDB Document Cache]
        S[Client Cache - React Query]
    end
```

## 2. Descrição Tecnológica

### Frontend
- **React 18** + **TypeScript** - Interface de usuário moderna
- **Next.js 15** - Framework full-stack com SSR
- **TanStack Query** - Gerenciamento de estado server-side
- **TanStack Table** - Tabelas interativas com paginação
- **Tailwind CSS** - Estilização utilitária
- **Radix UI** - Componentes acessíveis

### Backend
- **Next.js API Routes** - Endpoints RESTful
- **Prisma ORM** - Interface com MySQL
- **MongoDB Native Driver** - Conexão com cache
- **Node.js Cache** - Cache em memória

### Banco de Dados
- **MySQL** - Fonte de dados principal (view vw_dprodutos)
- **MongoDB** - Sistema de cache distribuído

## 3. Definições de Rotas

| Rota | Propósito | Cache |
|------|-----------|-------|
| `/api/produtos-mongodb` | Listagem principal de produtos com cache | ✅ MongoDB + Memory |
| `/api/produtos` | API legacy (MySQL direto) | ❌ Sem cache |
| `/api/produtos/categorias` | Categorias únicas | ✅ Memory (30min) |
| `/api/produtos/fornecedores` | Fornecedores únicos | ✅ Memory (30min) |
| `/api/cache/warmup-mongodb` | Pré-aquecimento do cache | ✅ Background |
| `/produtos` | Interface de listagem | ✅ Client-side |

## 4. Definições de API

### 4.1 API Principal - produtos-mongodb

#### GET /api/produtos-mongodb

**Parâmetros de Query:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|----------|
| page | number | false | Número da página (padrão: 1) |
| limit | number | false | Itens por página (padrão: 50) |
| search | string | false | Busca por código/descrição |
| categoria | string | false | Filtro por categoria (múltiplas separadas por vírgula) |
| fornecedor | string | false | Filtro por fornecedor (múltiplos separados por vírgula) |
| estoqueMinimo | boolean | false | Apenas produtos com estoque baixo |

**Resposta:**

```typescript
interface ProdutosResponse {
  produtos: Produto[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
  performance: {
    queryTime: string
    source: 'MongoDB Cache' | 'MySQL vw_dprodutos'
    cached: boolean
  }
}

interface Produto {
  CODIGO_INTERNO: string
  DESCRICAO: string
  VALOR_VAREJO: number
  VALOR_ATACADO: number
  VALOR_REVENDA: number
  CUSTO: number
  SALDO_ATUAL: number
  ESTOQUE_MINIMO: number
  FORNECEDOR: string
  CODIGO_GRUPO: string
  categoria_nome: string
  img: string
}
```

**Exemplo de Requisição:**
```bash
GET /api/produtos-mongodb?page=1&limit=20&search=iphone&categoria=Eletrônicos
```

**Exemplo de Resposta:**
```json
{
  "produtos": [
    {
      "CODIGO_INTERNO": "123456789",
      "DESCRICAO": "iPhone 15 Pro 128GB",
      "VALOR_VAREJO": 6999.00,
      "VALOR_ATACADO": 6500.00,
      "VALOR_REVENDA": 6200.00,
      "CUSTO": 5800.00,
      "SALDO_ATUAL": 12,
      "ESTOQUE_MINIMO": 5,
      "FORNECEDOR": "Apple Inc",
      "CODIGO_GRUPO": "ELET",
      "categoria_nome": "Eletrônicos",
      "img": "/images/iphone15pro.jpg"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  },
  "performance": {
    "queryTime": "15ms",
    "source": "MongoDB Cache",
    "cached": true
  }
}
```

#### POST /api/produtos-mongodb

**Metadados e Estatísticas**

**Requisição:**
```json
{ "type": "categorias" | "fornecedores" | "stats" }
```

**Resposta para categorias:**
```json
{
  "categorias": ["Eletrônicos", "Roupas", "Casa"],
  "cached": true,
  "source": "Cache",
  "performance": { "queryTime": "5ms" }
}
```

**Resposta para stats:**
```json
{
  "totalProdutos": 15420,
  "valorTotalEstoque": 2450000.50,
  "produtosSemEstoque": 45,
  "produtosEstoqueBaixo": 128,
  "cached": false,
  "source": "MySQL vw_dprodutos",
  "performance": { "queryTime": "85ms" }
}
```

## 5. Arquitetura do Servidor

### 5.1 Diagrama de Camadas

```mermaid
graph TD
    A[Client Request] --> B[Next.js API Route]
    B --> C[Cache Middleware]
    C --> D[Business Logic]
    D --> E[Data Access Layer]
    
    subgraph "API Layer"
        B
        F[Request Validation]
        G[Response Formatting]
        H[Error Handling]
    end
    
    subgraph "Cache Layer"
        C
        I[Memory Cache Check]
        J[Cache Key Generation]
        K[TTL Management]
    end
    
    subgraph "Business Layer"
        D
        L[Query Builder]
        M[Data Transformation]
        N[Sync Orchestrator]
    end
    
    subgraph "Data Layer"
        E
        O[Prisma MySQL]
        P[MongoDB Driver]
        Q[Connection Pool]
    end
```

### 5.2 Fluxo de Processamento

1. **Request Handling**
   - Validação de parâmetros
   - Geração de chave de cache
   - Verificação de cache em memória

2. **Cache Strategy**
   - Cache Hit: Retorna dados imediatamente
   - Cache Miss: Procede para consulta MySQL

3. **Data Retrieval**
   - Construção dinâmica de query SQL
   - Execução paralela (dados + contagem)
   - Processamento e formatação

4. **Async Synchronization**
   - Sincronização MongoDB em background
   - Bulk operations para performance
   - Indexação para busca otimizada

5. **Response Caching**
   - Armazenamento em cache de memória
   - TTL configurável por tipo de dados
   - Logs de performance

## 6. Modelo de Dados

### 6.1 Diagrama ER - View vw_dprodutos

```mermaid
erDiagram
    VW_DPRODUTOS {
        varchar CODIGO_INTERNO PK
        varchar DESCRICAO
        decimal VALOR_VAREJO
        decimal VALOR_ATACADO
        decimal VALOR_REVENDA
        decimal CUSTO
        float SALDO_ATUAL
        float ESTOQUE_MINIMO
        varchar FORNECEDOR
        varchar CODIGO_GRUPO
        varchar categoria_nome
        varchar img
    }
    
    MONGODB_CACHE {
        objectid _id PK
        varchar CODIGO_INTERNO UK
        varchar DESCRICAO
        number VALOR_VAREJO
        number VALOR_ATACADO
        number VALOR_REVENDA
        number CUSTO
        number SALDO_ATUAL
        number ESTOQUE_MINIMO
        varchar FORNECEDOR
        varchar CODIGO_GRUPO
        varchar categoria_nome
        varchar img
        date _updatedAt
        varchar _searchText
    }
    
    VW_DPRODUTOS ||--o{ MONGODB_CACHE : "sync"
```

### 6.2 DDL - Estrutura MongoDB

```javascript
// Collection: produtos
db.createCollection("produtos")

// Índices para performance
db.produtos.createIndex({ "CODIGO_INTERNO": 1 }, { unique: true })
db.produtos.createIndex({ "_searchText": "text" })
db.produtos.createIndex({ "categoria_nome": 1 })
db.produtos.createIndex({ "FORNECEDOR": 1 })
db.produtos.createIndex({ "_updatedAt": 1 })
db.produtos.createIndex({ 
  "SALDO_ATUAL": 1, 
  "ESTOQUE_MINIMO": 1 
}, { 
  name: "estoque_baixo_index" 
})

// TTL para limpeza automática (opcional)
db.produtos.createIndex(
  { "_updatedAt": 1 }, 
  { expireAfterSeconds: 86400 } // 24 horas
)
```

### 6.3 Queries de Exemplo

#### MySQL - View vw_dprodutos
```sql
-- Busca com filtros
SELECT 
  CODIGO_INTERNO,
  DESCRICAO,
  VALOR_VAREJO,
  SALDO_ATUAL,
  categoria_nome
FROM vw_dprodutos 
WHERE 
  (CODIGO_INTERNO LIKE '%123%' OR DESCRICAO LIKE '%iPhone%')
  AND categoria_nome = 'Eletrônicos'
  AND SALDO_ATUAL <= ESTOQUE_MINIMO
ORDER BY CODIGO_INTERNO
LIMIT 20 OFFSET 0;

-- Estatísticas
SELECT 
  COUNT(*) as totalProdutos,
  SUM(SALDO_ATUAL * VALOR_VAREJO) as valorTotalEstoque,
  SUM(CASE WHEN SALDO_ATUAL <= 0 THEN 1 ELSE 0 END) as produtosSemEstoque,
  SUM(CASE WHEN SALDO_ATUAL <= ESTOQUE_MINIMO THEN 1 ELSE 0 END) as produtosEstoqueBaixo
FROM vw_dprodutos;
```

#### MongoDB - Cache
```javascript
// Busca com filtros
db.produtos.find({
  $and: [
    {
      $or: [
        { "CODIGO_INTERNO": /123/i },
        { "DESCRICAO": /iPhone/i }
      ]
    },
    { "categoria_nome": "Eletrônicos" },
    { $expr: { $lte: ["$SALDO_ATUAL", "$ESTOQUE_MINIMO"] } }
  ]
})
.sort({ "CODIGO_INTERNO": 1 })
.limit(20)
.skip(0)

// Busca por texto
db.produtos.find(
  { $text: { $search: "iphone apple" } },
  { score: { $meta: "textScore" } }
).sort({ score: { $meta: "textScore" } })

// Agregação para estatísticas
db.produtos.aggregate([
  {
    $group: {
      _id: null,
      totalProdutos: { $sum: 1 },
      valorTotalEstoque: { 
        $sum: { $multiply: ["$SALDO_ATUAL", "$VALOR_VAREJO"] } 
      },
      produtosSemEstoque: {
        $sum: { $cond: [{ $lte: ["$SALDO_ATUAL", 0] }, 1, 0] }
      },
      produtosEstoqueBaixo: {
        $sum: { 
          $cond: [{ $lte: ["$SALDO_ATUAL", "$ESTOQUE_MINIMO"] }, 1, 0] 
        }
      }
    }
  }
])
```

## 7. Configuração de Deploy

### 7.1 Variáveis de Ambiente

```env
# MySQL - Fonte Principal
DATABASE_URL="mysql://user:pass@host:3306/loja_fisica"
MYSQL_HOST="localhost"
MYSQL_PORT="3306"
MYSQL_DATABASE="loja_fisica"
MYSQL_USER="root"
MYSQL_PASSWORD="password"

# MongoDB - Cache
MONGODB_URI="mongodb://localhost:27017"
MONGODB_DB_NAME="loja_cache"
MONGODB_COLLECTION="produtos"

# Cache Configuration
CACHE_TTL_PRODUTOS=600        # 10 minutos
CACHE_TTL_METADATA=1800       # 30 minutos
CACHE_MAX_SIZE=1000           # Máximo de chaves em memória

# Performance
MAX_QUERY_LIMIT=5000          # Limite máximo por consulta
DEFAULT_PAGE_SIZE=50          # Tamanho padrão da página
CONNECTION_POOL_SIZE=10       # Pool de conexões MySQL

# Monitoring
ENABLE_QUERY_LOGS=true        # Logs de performance
ENABLE_CACHE_METRICS=true     # Métricas de cache
LOG_LEVEL="info"              # Nível de log
```

### 7.2 Docker Configuration

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

# Dependencies
COPY package*.json ./
RUN npm ci --only=production

# Application
COPY . .
RUN npm run build

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1

EXPOSE 3000
CMD ["npm", "start"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=mysql://root:password@mysql:3306/loja_fisica
      - MONGODB_URI=mongodb://mongodb:27017
    depends_on:
      - mysql
      - mongodb
    restart: unless-stopped

  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: loja_fisica
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql
    restart: unless-stopped

  mongodb:
    image: mongo:7.0
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    restart: unless-stopped

volumes:
  mysql_data:
  mongodb_data:
```

### 7.3 Scripts de Inicialização

```bash
#!/bin/bash
# scripts/setup.sh

echo "🚀 Configurando ambiente..."

# 1. Verificar dependências
command -v node >/dev/null 2>&1 || { echo "Node.js não encontrado"; exit 1; }
command -v mysql >/dev/null 2>&1 || { echo "MySQL não encontrado"; exit 1; }
command -v mongod >/dev/null 2>&1 || { echo "MongoDB não encontrado"; exit 1; }

# 2. Instalar dependências
npm install

# 3. Configurar banco
npx prisma generate
npx prisma db pull

# 4. Verificar view vw_dprodutos
mysql -u root -p -e "SELECT COUNT(*) FROM loja_fisica.vw_dprodutos;"

# 5. Inicializar MongoDB
mongo --eval "db.produtos.createIndex({CODIGO_INTERNO: 1}, {unique: true})"

# 6. Warm-up cache
curl -X GET "http://localhost:3000/api/cache/warmup-mongodb"

echo "✅ Setup concluído!"
```

---

**Sistema desenvolvido para máxima performance e escalabilidade**

*Documentação técnica - Janeiro 2024*