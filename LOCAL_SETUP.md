# 🖥️ PARK MASTER - SETUP LOCAL (Sem Docker)

**Status**: ✅ Pronto para Desenvolvimento Local  
**Data**: 21 de janeiro de 2026

---

## ⚡ TL;DR (Resumo Rápido)

```bash
# Terminal 1: PostgreSQL
bash scripts/start-postgres.sh

# Terminal 2: Backend
bash scripts/start-backend.sh

# Terminal 3: Frontend
bash scripts/start-frontend.sh

# Navegador
http://localhost:5174
```

---

## 📋 Pré-requisitos

- ✅ Node.js (v24+)
- ✅ npm (v11+)
- ✅ PostgreSQL 15 (será instalado automaticamente)
- ✅ Homebrew (macOS)

---

## 🚀 Passo a Passo

### 1️⃣ Instalar Dependências (primeira vez)

```bash
# Backend
cd backend
npm install

# Frontend (voltar para raiz)
cd ..
npm install
```

### 2️⃣ Iniciar PostgreSQL (Terminal 1)

```bash
bash scripts/start-postgres.sh
```

Aguarde: ✅ **PostgreSQL funcionando!**

### 3️⃣ Iniciar Backend (Terminal 2)

```bash
bash scripts/start-backend.sh
```

Aguarde: ✅ **Server running on port 3000**

### 4️⃣ Iniciar Frontend (Terminal 3)

```bash
bash scripts/start-frontend.sh
```

Aguarde: ✅ **VITE v5.0.0**

### 5️⃣ Abrir no Navegador

```
http://localhost:5174
```

Você verá a página de Status!

---

## 📱 Acessos

| Serviço | URL |
|---------|-----|
| Frontend | http://localhost:5174 |
| Backend | http://localhost:3000 |
| Health | http://localhost:3000/health |
| PostgreSQL | localhost:5432 |

---

## 🔧 Scripts Disponíveis

```bash
# Iniciar PostgreSQL
bash scripts/start-postgres.sh

# Iniciar Backend
bash scripts/start-backend.sh

# Iniciar Frontend
bash scripts/start-frontend.sh

# Iniciar TUDO (abre 3 terminais)
bash scripts/start-all.sh

# Parar tudo
bash scripts/stop-all.sh

# Diagnóstico
bash scripts/diagnose.sh
```

---

## 🛑 Parar Tudo

### PostgreSQL
```bash
brew services stop postgresql@15
```

### Frontend e Backend
```bash
Pressione Ctrl+C em cada terminal
```

---

## 🔄 Reiniciar PostgreSQL

```bash
brew services restart postgresql@15
```

---

## 🐛 Troubleshooting

### PostgreSQL não inicia

```bash
# Reinstalar
brew uninstall postgresql@15
brew install postgresql@15

# Ou reset
rm -rf /usr/local/var/postgres
brew services start postgresql@15
```

### Erro: "Port 3000 already in use"

```bash
lsof -ti:3000 | xargs kill -9
```

### Erro: "Port 5174 already in use"

```bash
lsof -ti:5174 | xargs kill -9
```

### Backend não conecta com banco

```bash
# Verificar se PostgreSQL está rodando
brew services list | grep postgres

# Criar banco se não existir
createdb parkmaster_db

# Testar conexão
psql -d parkmaster_db -c "SELECT version();"
```

### Frontend não carrega

```bash
# Limpar cache
rm -rf node_modules .vite

# Reinstalar
npm install

# Iniciar novamente
npm run dev
```

---

## 📊 Estrutura do Projeto

```
Park-Master/
├── frontend/
│   ├── components/    (Componentes React)
│   ├── index.tsx
│   └── ...
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/
│   │   └── config/
│   ├── package.json
│   └── ...
├── scripts/           (Scripts de utilidade)
│   ├── start-postgres.sh
│   ├── start-backend.sh
│   ├── start-frontend.sh
│   ├── start-all.sh
│   ├── stop-all.sh
│   └── diagnose.sh
└── package.json
```

---

## 🔐 Credenciais de Teste

**Email**: `teste@parkmaster.com`  
**Senha**: `123456`

---

## 📝 Arquivo de Configuração

Backend: `backend/.env`

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/parkmaster_db
JWT_SECRET=parkmaster_jwt_secret_dev_key_2026
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5174
```

---

## 🎯 Próximos Passos

1. ✅ Instalar Node.js (se não tiver)
2. ✅ Executar: `bash scripts/start-postgres.sh`
3. ✅ Executar: `bash scripts/start-backend.sh`
4. ✅ Executar: `bash scripts/start-frontend.sh`
5. ✅ Abrir: `http://localhost:5174`
6. ✅ Criar conta e fazer login

---

## ✨ O Que Você Tem

✅ Frontend React (Vite)  
✅ Backend Node.js (TypeScript)  
✅ PostgreSQL 15  
✅ Autenticação JWT  
✅ API RESTful  
✅ Página de Status  
✅ Sistema completo!  

---

## 🚀 Pronto!

Tudo está pronto para desenvolvimento local.

Boa sorte! 🎉

---

**Versão**: 1.0.0  
**Data**: 21 de janeiro de 2026  
**Setup**: Local (sem Docker)
