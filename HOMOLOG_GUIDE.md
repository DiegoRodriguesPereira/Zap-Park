# 🚀 Guia de Homologação - Park Master

## Fluxo de Startup do Sistema

### 1️⃣ Iniciar o Backend
```bash
cd backend
npm run dev
```

O backend iniciará em `http://localhost:3000`

### 2️⃣ Iniciar o Frontend (novo terminal)
```bash
npm run dev
```

O frontend iniciará em `http://localhost:5174`

### 3️⃣ Acessar a Aplicação

Abra `http://localhost:5174` no navegador.

## ✅ Fluxo de Status e Login

### Página de Status (Automática)
Quando você abre a aplicação, ela verifica automaticamente:
- ✅ Conexão com o servidor API
- ✅ Conexão com o Banco de Dados PostgreSQL
- ✅ Latência de resposta
- ✅ Status do ambiente (development, staging, production)

**Aguarde até que todos os itens estejam verdes (conectado).**

### Depois do Status ✅
Após confirmar que o sistema está operacional, você será redirecionado para a **Página de Login**.

## 🔐 Autenticação

### Opção 1: Testar com Usuário Pré-configurado
```
Email: teste@parkmaster.com
Senha: 123456
```

### Opção 2: Criar Nova Conta
Clique em "Criar Nova Conta" e preencha:
- Primeiro Nome: seu nome
- Sobrenome: seu sobrenome  
- Email: seu email
- Senha: sua senha

### Fluxo de Autenticação
1. Insira email e senha
2. O sistema valida com o banco de dados PostgreSQL
3. Se válido, prossegue para **Verificação 2FA**
4. Insira qualquer código de 6 dígitos (será autenticado)
5. Bem-vindo! 🎉

## 📊 Página de Status Detalhada

A página de status mostra:

### Servidor API
- Status: Ativo/Inativo
- Porta: 3000
- Uptime: tempo que o servidor está rodando

### Banco de Dados
- Status: Conectado/Desconectado
- Latência: tempo de resposta do banco
- Hora do Servidor: hora sincronizada

### Ambiente
- Development
- Staging  
- Production

### Última Verificação
- Timestamp da última tentativa de conexão

## 🔧 Troubleshooting

### Erro: "Não foi possível conectar ao servidor"
```
Solução:
1. Verifique se o backend está rodando (npm run dev)
2. Verifique a porta 3000: lsof -i :3000
3. Verifique se o PostgreSQL está rodando
```

### Erro: "Banco de dados desconectado"
```
Verifique:
1. PostgreSQL está rodando? brew services list
2. DATABASE_URL em backend/.env está correta?
3. Credenciais do banco estão corretas?
```

### Erro: "Email ou senha inválidos"
```
Verifique:
1. O usuário existe no banco de dados
2. A senha está correta
3. Se for novo usuário, clique em "Criar Nova Conta"
```

## 📝 Variáveis de Ambiente Necessárias

### Backend (`backend/.env`)
```env
# Banco de Dados
DATABASE_URL=postgresql://postgres:password@localhost:5432/parkmaster_db

# JWT
JWT_SECRET=sua_chave_secreta_super_segura_123

# Servidor
PORT=3000
NODE_ENV=development

# Stripe (para pagamentos)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# PayPal (para pagamentos)
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
PAYPAL_MODE=sandbox

# Frontend
FRONTEND_URL=http://localhost:5174
```

## 🗄️ Inicializar Banco de Dados

Se for primeira vez, o banco será inicializado automaticamente ao iniciar o backend:

```bash
cd backend
npm run dev
```

O sistema criará automaticamente:
- Tabela `users`
- Tabela `tenants`
- Tabela `tenant_members`
- Tabela `subscriptions`
- Tabela `payments`
- Tabela `features`
- Tabela `invoices`

## 🧪 Testar Fluxo Completo

### 1. Criar Nova Conta
```
Nome: Carlos
Sobrenome: Silva
Email: carlos@teste.com
Senha: 123456
```

### 2. Fazer Login
```
Email: carlos@teste.com
Senha: 123456
```

### 3. Verificação 2FA
```
Código: 123456 (qualquer código de 6 dígitos)
```

### 4. ✅ Sucesso!
Você está dentro do painel!

## 📱 Acessos Rápidos

| URL | Descrição |
|-----|-----------|
| http://localhost:5174 | Frontend |
| http://localhost:3000/health | Status do Backend |
| http://localhost:3000/api/auth/login | Endpoint de Login |
| http://localhost:3000/api/auth/register | Endpoint de Registro |

## 🔗 Endpoints Principais da API

### Autenticação
```
POST   /api/auth/register       # Criar conta
POST   /api/auth/login          # Login
```

### Verificar Status
```
GET    /api/health              # Status completo do sistema
```

## 🎯 Próximos Passos

1. ✅ Testar login com usuário novo
2. ✅ Testar login com usuário existente
3. ✅ Verificar página de status
4. ✅ Integrar com banco de dados real
5. ✅ Integrar pagamentos (Stripe/PayPal/PIX)
6. ✅ Deploy em ambiente de produção

## 📞 Suporte

Se encontrar problemas:

1. Verifique o console do navegador (F12)
2. Verifique os logs do backend:
   ```bash
   cd backend
   npm run dev
   ```
3. Verifique se PostgreSQL está rodando
4. Verifique as variáveis de ambiente

---

**Status**: ✅ Sistema Pronto para Homologação  
**Data**: 21 de janeiro de 2026  
**Versão**: 1.0.0
