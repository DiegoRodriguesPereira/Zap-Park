# 🔧 Solução: PostgreSQL local

## ❌ O erro típico
```
Erro de Conexão
Unexpected token '<', " <!DOCTYPE "... is not valid JSON
```
O backend não conseguiu conectar ao banco.

---

## ✅ Instale e inicie o PostgreSQL (macOS)

### Opção 1: Homebrew (recomendado)
```bash
# Instalar Homebrew (se precisar)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Instalar PostgreSQL 15
brew install postgresql@15

# Iniciar o serviço
brew services start postgresql@15

# Criar o banco
createdb parkmaster_db

# Validar
psql -d parkmaster_db -c "SELECT version();"
```

### Opção 2: Download direto
1. Baixe https://www.postgresql.org/download/macosx/
2. Instale usando o wizard
3. Porta padrão 5432
4. Crie o banco `parkmaster_db`

---

## 🔑 Configuração do backend
No arquivo `backend/.env`:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/parkmaster_db
JWT_SECRET=parkmaster_jwt_secret_dev_key_2026
PORT=3000
NODE_ENV=development
```
Substitua `username` e `password` conforme seu Postgres.

---

## 🚀 Subir serviços
```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (outro terminal)
cd /Users/carlos/Desktop/Park-Master
npm install
npm run dev
```

Abra http://localhost:5174. O health fica em http://localhost:3000/health.

---

## 🐛 Troubleshooting rápido
- `connect ECONNREFUSED`: Postgres não está rodando. Rode `brew services start postgresql@15`.
- `database "parkmaster_db" does not exist`: crie com `createdb parkmaster_db`.
- `password authentication failed`: revise credenciais em `backend/.env`.
- Porta 3000 em uso: `lsof -ti:3000 | xargs kill -9`.

---

## 📊 Verificar status (Homebrew)
```bash
brew services list | grep postgresql
brew services restart postgresql@15
brew services stop postgresql@15
```

---

## 🎯 Checklist rápido
- [ ] PostgreSQL instalado (`psql --version`)
- [ ] Serviço rodando (`brew services list`)
- [ ] Banco criado (`createdb parkmaster_db`)
- [ ] `.env` configurado
- [ ] Backend `npm run dev`
- [ ] Health `curl http://localhost:3000/health`
- [ ] Frontend `npm run dev`
- [ ] App abre em `http://localhost:5174`

---

**Próximo passo**: confirmar o health e seguir para o login. 🚀
