# 🔧 Configuração Inicial - Dashboard de Produtos

## Checklist de Configuração

### ✅ 1. Pré-requisitos
- [ ] Node.js 18 ou superior instalado
- [ ] MySQL executando
- [ ] Banco `loja_fisica` criado
- [ ] View `vw_dprodutos` disponível no banco

### ✅ 2. Configuração do Projeto
```bash
# Instalar dependências
npm install

# Configurar arquivo .env
cp .env.example .env
# Editar .env com suas credenciais do MySQL
```

### ✅ 3. Configurar Prisma
```bash
# Gerar cliente Prisma
npx prisma generate

# (Opcional) Visualizar banco
npx prisma studio
```

### ✅ 4. Executar Aplicação
```bash
# Desenvolvimento
npm run dev

# Produção
npm run build
npm start
```

## 🔍 Verificação da View vw_dprodutos

Execute esta query SQL para verificar se a view está funcionando:

```sql
-- Testar se a view existe e tem dados
SELECT COUNT(*) as total_produtos FROM vw_dprodutos;

-- Verificar estrutura
DESCRIBE vw_dprodutos;

-- Amostra dos dados
SELECT * FROM vw_dprodutos LIMIT 5;
```

## ⚡ Exemplo de Arquivo .env

```env
# Database Connection
DATABASE_URL="mysql://root:senha123@localhost:3306/loja_fisica"

# Next.js Configuration
NEXTAUTH_SECRET="minha-chave-super-secreta-aleatoria-123"
NEXTAUTH_URL="http://localhost:4040"
```

## 🚨 Problemas Comuns

### Erro de Conexão MySQL
```bash
# Verificar se MySQL está executando
sudo systemctl status mysql

# Ou no Windows:
net start mysql
```

### View não encontrada
```sql
-- Verificar se a view existe
SHOW FULL TABLES IN loja_fisica WHERE TABLE_TYPE LIKE 'VIEW';
```

### Portas em uso
```bash
# Verificar se a porta 4040 está livre
netstat -an | grep 4040

# Ou usar porta diferente:
npm run dev -- -p 3001
```

---

**📝 Documentação completa no README.md**