🔍 GUIA DE DIAGNÓSTICO COMPLETO DO PARK MASTER
═══════════════════════════════════════════════════════════════

OBJETIVO:
O script diagnose.sh verifica COMPLETAMENTE o sistema e identifica todos os erros.

═══════════════════════════════════════════════════════════════
COMO USAR
═══════════════════════════════════════════════════════════════

Execute na raiz do projeto:
$ bash scripts/diagnose.sh

O script vai:
✓ Verificar Node.js, npm, PostgreSQL instalados
✓ Verificar quais serviços estão rodando
✓ Conectar ao banco de dados PostgreSQL
✓ Listar TODAS as tabelas do banco
✓ Verificar usuários cadastrados
✓ Testar o health endpoint da API
✓ Testar autenticação (login)
✓ Verificar arquivos críticos
✓ Mostrar informações detalhadas do PostgreSQL

═══════════════════════════════════════════════════════════════
EXEMPLO DE SAÍDA COMPLETA
═══════════════════════════════════════════════════════════════

[1] AMBIENTE
✓ Node.js: v24.13.0
✓ npm: 11.6.2
✓ PostgreSQL client: 15.4

[2] SERVIÇOS RODANDO
✓ PostgreSQL rodando: http://localhost:5432
✓ Backend rodando: http://localhost:3000
✓ Frontend rodando: http://localhost:5174

[3] BANCO DE DADOS
✓ Conexão com banco 'parkmaster_db': OK
✓ Tabelas criadas: 5 tabelas encontradas

Tabelas no banco:
  • users (2 linhas)
  • parking_lots (1 linhas)
  • payments (0 linhas)
  • sessions (0 linhas)
  • features (3 linhas)

Verificação de usuários:
✓ Tabela 'users' existe: 2 usuários

Usuários cadastrados:
    → 1 | teste@parkmaster.com | 2026-01-21 10:30:15.123456
    → 2 | admin@parkmaster.com | 2026-01-21 10:32:45.654321

Informações do banco:
  • Tamanho: 1200 kB

[4] CONFIGURAÇÃO DO BACKEND
✓ Arquivo .env existe
    • DATABASE_URL configurada: postgresql://postgres:postgres@localhost:5432/park...
    • JWT_SECRET configurada
    • PORT configurada: 3000
✓ Backend node_modules: EXISTS
✓ Frontend node_modules: EXISTS

[5] HEALTH CHECK DA API
✓ Health endpoint (/health): RESPONDENDO
    Resposta:
    {
      "status": "ok",
      "database": "connected",
      "uptime": 3600,
      "timestamp": "2026-01-21T10:30:00.000Z"
    }

[6] TESTE DE AUTENTICAÇÃO
Tentando login com teste@parkmaster.com...
✓ Login endpoint: FUNCIONANDO
    ✓ Token recebido: eyJhbGciOiJIUzI1NiIsInR5cCI6...

[7] ARQUIVOS CRÍTICOS
✓ backend/src/index.ts
✓ backend/src/config/database.ts
✓ backend/package.json
✓ package.json
✓ vite.config.ts
✓ components/Login.tsx
✓ components/Status.tsx
✓ App.tsx
✓ index.tsx

[8] TESTES DETALHADOS DE BANCO
  • Versão PostgreSQL: PostgreSQL 15.4
  • Conexões ativas: 3
  • Extensions: 0
  • Índices: 2

RESUMO GERAL: 18✓ SUCESSO | 0✗ ERRO

✓ TUDO FUNCIONANDO PERFEITAMENTE!

🌐 Acesse:
  Frontend:  http://localhost:5174
  Backend:   http://localhost:3000
  Health:    http://localhost:3000/health

═══════════════════════════════════════════════════════════════
DECIFRANDO OS ERROS
═══════════════════════════════════════════════════════════════

ERRO: ✗ PostgreSQL client: NÃO ENCONTRADO
─────────────────────────────────────────
Significado: PostgreSQL não está instalado na máquina
Solução:     $ bash scripts/start-postgres.sh
             (vai instalar automaticamente via Homebrew)


ERRO: ✗ PostgreSQL rodando: NÃO ESTÁ RODANDO
─────────────────────────────────────────
Significado: PostgreSQL foi instalado mas não foi iniciado
Solução:     $ bash scripts/start-postgres.sh
             (inicia o serviço automaticamente)


ERRO: ✗ Conexão com banco 'parkmaster_db': FALHOU
─────────────────────────────────────────
Significado: Não consegue conectar ao banco de dados
Possíveis causas:
  • PostgreSQL não está rodando
  • Banco 'parkmaster_db' não foi criado
  • Senha ou usuário incorretos
Solução:
  1. Certifique-se que PostgreSQL está rodando
  2. Execute o backend para criar o banco automaticamente:
     $ bash scripts/start-backend.sh


ERRO: ✗ Tabelas criadas: NENHUMA TABELA ENCONTRADA
─────────────────────────────────────────
Significado: O banco existe mas está vazio (sem tabelas)
Causa:       O backend ainda não executou as migrações
Solução:     
  1. Inicie o backend: $ bash scripts/start-backend.sh
  2. Aguarde 10 segundos para as migrações executarem
  3. Execute o diagnóstico novamente


ERRO: ✗ Tabela 'users': NÃO EXISTE
─────────────────────────────────────────
Significado: Tabela de usuários não foi criada
Solução:
  1. Inicie o backend: $ bash scripts/start-backend.sh
  2. Aguarde 10 segundos
  3. Execute o diagnóstico novamente


ERRO: ✗ Login endpoint: HTTP 404
─────────────────────────────────────────
Significado: Endpoint /api/auth/login não existe
Causa:       Backend não executou corretamente
Solução:
  1. Verifique se backend está rodando: nc -z localhost 3000
  2. Se não está, inicie: $ bash scripts/start-backend.sh
  3. Aguarde 15 segundos para inicializar completamente
  4. Execute o diagnóstico novamente


ERRO: ✗ Login endpoint: HTTP 401
─────────────────────────────────────────
Significado: Usuário ou senha incorretos
Solução:
  1. Crie um novo usuário via POST /api/auth/register
  2. Ou use as credenciais padrão:
     Email: teste@parkmaster.com
     Senha: 123456


ERRO: ✗ Frontend rodando: NÃO ESTÁ RODANDO
─────────────────────────────────────────
Significado: Frontend Vite não foi iniciado
Solução:     $ bash scripts/start-frontend.sh
             (em um novo terminal)


ERRO: ✗ Backend node_modules: NÃO ENCONTRADO
─────────────────────────────────────────
Significado: Dependências do backend não foram instaladas
Solução:
  $ cd backend
  $ npm install
  $ cd ..


ERRO: ✗ Frontend node_modules: NÃO ENCONTRADO
─────────────────────────────────────────
Significado: Dependências do frontend não foram instaladas
Solução:
  $ npm install


ERRO: ✗ Arquivo .env: NÃO ENCONTRADO
─────────────────────────────────────────
Significado: Arquivo de configuração do backend não existe
Solução:     Crie backend/.env com:
             DATABASE_URL=postgresql://postgres:postgres@localhost:5432/parkmaster_db
             JWT_SECRET=parkmaster_jwt_secret_dev_key_2026
             PORT=3000
             NODE_ENV=development
             FRONTEND_URL=http://localhost:5174


═══════════════════════════════════════════════════════════════
PASSO A PASSO PARA FIXAR TODOS OS ERROS
═══════════════════════════════════════════════════════════════

1️⃣  INSTALAÇÃO (executar UMA VEZ)
─────────────────────────────────
$ bash scripts/start-postgres.sh
(Aguarde completar)

2️⃣  INICIAR OS SERVIÇOS (em 3 terminais diferentes)
─────────────────────────────────
Terminal 1:
$ bash scripts/start-postgres.sh

Terminal 2:
$ bash scripts/start-backend.sh
(Aguarde até ver "Server listening on http://localhost:3000")

Terminal 3:
$ bash scripts/start-frontend.sh
(Aguarde até ver "ready in ... ms")

3️⃣  VERIFICAR COM DIAGNÓSTICO
─────────────────────────────────
Em um 4º terminal:
$ bash scripts/diagnose.sh

Deve mostrar tudo em ✓ GREEN

4️⃣  ACESSAR O SISTEMA
─────────────────────────────────
Abra no navegador: http://localhost:5174

Faça login:
Email: teste@parkmaster.com
Senha: 123456

═══════════════════════════════════════════════════════════════
TROUBLESHOOTING AVANÇADO
═══════════════════════════════════════════════════════════════

PROBLEMA: Porta 5432 já em uso
Solução:  $ lsof -i :5432
          Kill o processo que está usando


PROBLEMA: Porta 3000 já em uso
Solução:  $ lsof -i :3000
          Kill o processo que está usando


PROBLEMA: Banco de dados corrompido
Solução:  
  $ brew services stop postgresql@15
  $ brew services start postgresql@15
  $ bash scripts/start-backend.sh


PROBLEMA: Migrations não rodaram
Solução:
  1. Verifique backend/src/migrations/init.ts existe
  2. Inicie o backend novamente
  3. Verifique os logs


PROBLEMA: Usuário 'postgres' não existe
Solução:
  $ createuser postgres
  $ psql -U postgres -c "ALTER USER postgres PASSWORD 'postgres'"


═══════════════════════════════════════════════════════════════
LEITURA DA SAÍDA
═══════════════════════════════════════════════════════════════

SESSÃO [1] - AMBIENTE
├─ Mostra versões instaladas
└─ ✓ = Instalado | ✗ = Não instalado

SESSÃO [2] - SERVIÇOS RODANDO
├─ Verifica se PostgreSQL está rodando
├─ Verifica se Backend está rodando
└─ Verifica se Frontend está rodando

SESSÃO [3] - BANCO DE DADOS
├─ Tenta conectar ao banco
├─ Lista todas as tabelas
├─ Conta usuários cadastrados
└─ Mostra tamanho do banco

SESSÃO [4] - CONFIGURAÇÃO
├─ Verifica arquivo .env
├─ Verifica variáveis de ambiente
└─ Verifica node_modules

SESSÃO [5] - HEALTH CHECK
├─ Testa endpoint /health
└─ Mostra tempo de resposta

SESSÃO [6] - AUTENTICAÇÃO
├─ Testa login com teste@parkmaster.com
└─ Valida se JWT funciona

SESSÃO [7] - ARQUIVOS
└─ Verifica se todos os arquivos críticos existem

SESSÃO [8] - BANCO DETALHADO
├─ Mostra versão do PostgreSQL
├─ Mostra conexões ativas
├─ Mostra extensions
└─ Mostra índices

RESUMO
└─ Contador de erros e sucessos

═══════════════════════════════════════════════════════════════
DICAS FINAIS
═══════════════════════════════════════════════════════════════

✓ Execute o diagnóstico ANTES de começar desenvolvimento
✓ Se não consegue rodar algo, sempre execute o diagnóstico
✓ Leia o diagnóstico INTEIRAMENTE, não apenas o resumo
✓ Se tiver dúvida, execute o diagnóstico novamente
✓ Use o diagnóstico para identificar EXATAMENTE qual erro tem

═══════════════════════════════════════════════════════════════
