# 📊 Dashboard de Produtos - View vw_dprodutos

Uma aplicação Next.js moderna para visualizar e analisar os dados da view `vw_dprodutos` do banco de dados `loja_fisica`.

## ✨ Funcionalidades

### 📈 Dashboard Principal
- Cards com estatísticas gerais dos produtos
- Gráfico de barras: produtos por categoria
- Gráfico de pizza: distribuição por marca
- Top 10 produtos mais caros e mais baratos

### 📋 Listagem de Produtos
- Tabela interativa com todos os dados da view
- Filtros e busca global
- Ordenação por colunas
- Paginação client-side
- Indicadores visuais para estoque baixo
- Design responsivo

### 🔍 Campos Exibidos
- **Código Interno**: Identificador único do produto
- **Descrição**: Nome/descrição do produto
- **Marca**: Marca do produto
- **Categoria**: Categoria do produto
- **Preços**: Varejo, Atacado e Revenda
- **Estoque**: Saldo atual com alerta para estoque baixo
- **Fornecedor**: Fornecedor principal

## 🛠️ Tecnologias Utilizadas

### Frontend
- **Next.js 15** - Framework React com SSR
- **TypeScript** - Type safety
- **Tailwind CSS** - Estilização
- **React Query (TanStack)** - Gerenciamento de estado server
- **React Table (TanStack)** - Tabelas interativas
- **Recharts** - Gráficos e visualizações
- **Lucide React** - Ícones
- **Radix UI** - Componentes acessíveis

### Backend
- **Prisma ORM** - Conexão e queries do banco
- **MySQL** - Banco de dados
- **Next.js API Routes** - API endpoints

## 🚀 Configuração e Instalação

### 1. Pré-requisitos
- Node.js 18+ 
- MySQL com banco `loja_fisica` configurado
- View `vw_dprodutos` criada no banco

### 2. Clone e Instalação
```bash
# Clone o repositório (ou navegue até a pasta)
cd produtos-dashboard

# Instale as dependências
npm install
```

### 3. Configuração do Banco de Dados
Edite o arquivo `.env` na raiz do projeto:

```env
# Database
DATABASE_URL="mysql://seu_usuario:sua_senha@localhost:3306/loja_fisica"

# Next.js
NEXTAUTH_SECRET="sua-chave-secreta-aqui"
NEXTAUTH_URL="http://localhost:4040"
```

**⚠️ Importante**: Substitua `seu_usuario` e `sua_senha` pelas credenciais corretas do seu MySQL.

### 4. Configuração do Prisma
```bash
# Gerar o cliente Prisma
npx prisma generate

# (Opcional) Visualizar o banco no Prisma Studio
npx prisma studio
```

### 5. Executar o Projeto
```bash
# Desenvolvimento
npm run dev

# Produção
npm run build
npm start
```

A aplicação estará disponível em: `http://localhost:4040`

## 📁 Estrutura do Projeto

```
src/
├── app/
│   ├── api/
│   │   ├── produtos/         # API endpoints para produtos
│   │   └── dashboard/        # API endpoint para dashboard
│   ├── page.tsx              # Página principal
│   └── layout.tsx            # Layout global
├── components/
│   ├── ui/                   # Componentes base (Button, Card, etc.)
│   ├── produtos/             # Componentes específicos de produtos
│   └── dashboard/            # Componentes do dashboard
├── hooks/                    # React hooks customizados
├── lib/                      # Utilitários (Prisma, formatação)
├── providers/                # Providers (React Query)
└── types/                    # Definições TypeScript
```

## 🎨 Interface

### Dashboard
- **Cards informativos**: Total de produtos, categorias, valor em estoque
- **Gráfico de barras**: Top 8 categorias com mais produtos
- **Gráfico de pizza**: Top 6 marcas por quantidade
- **Listas classificadas**: Produtos mais caros e mais baratos

### Tabela de Produtos
- **Busca global**: Pesquisa por código, descrição ou marca
- **Ordenação**: Clique nos cabeçalhos das colunas
- **Paginação**: Navegação entre páginas (20 itens por página)
- **Alertas visuais**: Ícone de alerta para produtos com estoque baixo
- **Responsivo**: Adaptável para desktop, tablet e mobile

## 🔧 Personalização

### Modificar Quantidade de Itens por Página
No arquivo `src/components/produtos/produtos-table.tsx`, linha 104:
```typescript
initialState: {
  pagination: {
    pageSize: 20, // Altere este valor
  },
},
```

### Adicionar Novos Filtros
1. Adicione o filtro no tipo `ProdutoFilters` em `src/types/produto.ts`
2. Implemente a lógica na API `src/app/api/produtos/route.ts`
3. Adicione os controles na interface

### Personalizar Cores dos Gráficos
No arquivo `src/components/dashboard/dashboard-stats.tsx`, linha 16:
```typescript
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d']
```

## 🐛 Solução de Problemas

### Erro de Conexão com Banco
1. Verifique se o MySQL está rodando
2. Confirme as credenciais no arquivo `.env`
3. Teste a conexão: `npx prisma studio`

### Erro "Tabela não encontrada"
1. Verifique se a view `vw_dprodutos` existe no banco
2. Execute: `npx prisma db pull` para atualizar o schema

### Dados não aparecem
1. Verifique se há dados na view `vw_dprodutos`
2. Execute uma consulta SQL diretamente: `SELECT * FROM vw_dprodutos LIMIT 10;`

## 📊 Estrutura da View vw_dprodutos

A aplicação espera que a view `vw_dprodutos` tenha os seguintes campos:

```sql
CODIGO_INTERNO    VARCHAR(13)   -- Chave primária
DESCRICAO         VARCHAR(24)   -- Nome do produto
MARCA             VARCHAR(40)   -- Marca
VALOR_VAREJO      FLOAT         -- Preço varejo
VALOR_ATACADO     FLOAT         -- Preço atacado  
VALOR_REVENDA     FLOAT         -- Preço revenda
CUSTO             DECIMAL(19,4) -- Custo
SALDO_ATUAL       FLOAT         -- Estoque atual
ESTOQUE_MINIMO    FLOAT         -- Estoque mínimo
FORNECEDOR        VARCHAR(40)   -- Fornecedor
CODIGO_GRUPO      VARCHAR(4)    -- Grupo/categoria
categoria_nome    VARCHAR(33)   -- Nome da categoria
img               VARCHAR(255)  -- Caminho imagem
```

## 🚀 Próximas Funcionalidades

- [ ] Filtros avançados na interface
- [ ] Exportação para Excel/CSV  
- [ ] Modal com detalhes completos do produto
- [ ] Gráficos de tendência temporal
- [ ] Sistema de alertas personalizáveis
- [ ] Modo escuro
- [ ] Relatórios automatizados

## 📝 Licença

Este projeto foi desenvolvido como solução para visualização de dados do banco `loja_fisica`.

---

**Desenvolvido com ❤️ usando Next.js e TypeScript**
