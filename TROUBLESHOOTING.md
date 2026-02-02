🐛 TROUBLESHOOTING - SOLUÇÕES RÁPIDAS
═════════════════════════════════════════════════════════════════

Não consegue identificar o problema? Veja aqui!

═════════════════════════════════════════════════════════════════
PROBLEMA: Sistema não funciona / tudo está vermelho
═════════════════════════════════════════════════════════════════

SOLUÇÃO RÁPIDA:
1. Execute: $ bash scripts/fix.sh
2. Escolha: 6 (Iniciar TUDO)
3. Aguarde 30 segundos
4. Em outro terminal: $ bash scripts/diagnose.sh

═════════════════════════════════════════════════════════════════
ERRO 1: ✗ PostgreSQL client: NÃO ENCONTRADO
═════════════════════════════════════════════════════════════════

O QUE É:
PostgreSQL não está instalado no computador.

SOLUÇÃO:
$ bash scripts/fix.sh
Escolha opção 2: Instalar PostgreSQL

OU manual:
$ brew install postgresql@15

═════════════════════════════════════════════════════════════════
ERRO 2: ✗ PostgreSQL rodando: NÃO ESTÁ RODANDO
═════════════════════════════════════════════════════════════════

O QUE É:
PostgreSQL está instalado mas não foi iniciado.

SOLUÇÃO:
$ bash scripts/fix.sh
Escolha opção 3: Iniciar PostgreSQL

OU manual:
$ brew services start postgresql@15

═════════════════════════════════════════════════════════════════
ERRO 3: ✗ Conexão com banco 'parkmaster_db': FALHOU
═════════════════════════════════════════════════════════════════

O QUE É:
Não consegue conectar ao banco de dados.

POSSÍVEIS CAUSAS:
1. PostgreSQL não está rodando
2. Banco não foi criado
3. Senha está errada

SOLUÇÃO:
1. Certifique-se que PostgreSQL está rodando:
   $ bash scripts/diagnose.sh
   (veja se PostgreSQL está ✓)

2. Se não está, inicie:
   $ bash scripts/start-postgres.sh

3. Se ainda não funciona, recrie o banco:
   $ bash scripts/fix.sh
   Escolha opção 8: Recriar banco de dados

═════════════════════════════════════════════════════════════════
ERRO 4: ✗ Tabelas criadas: NENHUMA TABELA ENCONTRADA
═════════════════════════════════════════════════════════════════

O QUE É:
Banco de dados existe mas está vazio (migrations não rodaram).

SOLUÇÃO:
1. Inicie o backend:
   $ bash scripts/start-backend.sh

2. Aguarde 15 segundos (migrations estão rodando)

3. Execute diagnóstico novamente:
   $ bash scripts/diagnose.sh

4. Se ainda nada, reinicie backend com:
   $ bash scripts/fix.sh
   Escolha opção 4: Iniciar Backend

═════════════════════════════════════════════════════════════════
ERRO 5: ✗ Backend rodando: NÃO ESTÁ RODANDO
═════════════════════════════════════════════════════════════════

O QUE É:
Backend Node.js não foi iniciado.

SOLUÇÃO:
$ bash scripts/start-backend.sh

OU com menu:
$ bash scripts/fix.sh
Escolha opção 4: Iniciar Backend

═════════════════════════════════════════════════════════════════
ERRO 6: ✗ Frontend rodando: NÃO ESTÁ RODANDO
═════════════════════════════════════════════════════════════════

O QUE É:
Frontend Vite não foi iniciado.

SOLUÇÃO:
$ bash scripts/start-frontend.sh

OU com menu:
$ bash scripts/fix.sh
Escolha opção 5: Iniciar Frontend

═════════════════════════════════════════════════════════════════
ERRO 7: ✗ Health endpoint (/health): HTTP 404
═════════════════════════════════════════════════════════════════

O QUE É:
Backend está rodando mas endpoint não existe.

POSSÍVEL CAUSA:
Backend não inicializou completamente

SOLUÇÃO:
1. Aguarde 10 segundos
2. Execute diagnóstico novamente:
   $ bash scripts/diagnose.sh

Se ainda não funcionar:
1. Mate o backend:
   Ctrl+C no terminal do backend

2. Reinicie:
   $ bash scripts/start-backend.sh

3. Aguarde 15 segundos
4. Execute diagnóstico:
   $ bash scripts/diagnose.sh

═════════════════════════════════════════════════════════════════
ERRO 8: ✗ Login endpoint: HTTP 404
═════════════════════════════════════════════════════════════════

O QUE É:
Endpoint de login não foi encontrado.

CAUSA:
Backend não inicializou, ou há erro no código.

SOLUÇÃO:
1. Verifique se backend está rodando:
   $ bash scripts/diagnose.sh

2. Se está rodando, reinicie:
   Ctrl+C no terminal do backend
   $ bash scripts/start-backend.sh
   Aguarde 15 segundos

3. Teste novamente:
   $ bash scripts/diagnose.sh

═════════════════════════════════════════════════════════════════
ERRO 9: ✗ Login endpoint: HTTP 401
═════════════════════════════════════════════════════════════════

O QUE É:
Usuário ou senha incorretos.

SOLUÇÃO:
1. Crie um novo usuário:
   $ bash scripts/test-connection.sh
   (executa POST /register automaticamente)

2. Ou use credenciais padrão:
   Email: teste@parkmaster.com
   Senha: 123456

   (Este usuário deve existir no banco)

3. Verifique no diagnóstico se usuário existe:
   $ bash scripts/diagnose.sh
   (veja seção "Usuários cadastrados")

═════════════════════════════════════════════════════════════════
ERRO 10: ✗ Arquivo .env: NÃO ENCONTRADO
═════════════════════════════════════════════════════════════════

O QUE É:
Arquivo de configuração backend/.env não existe.

SOLUÇÃO:
Crie o arquivo backend/.env com:

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/parkmaster_db
JWT_SECRET=parkmaster_jwt_secret_dev_key_2026
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5174

Depois reinicie o backend:
$ bash scripts/start-backend.sh

═════════════════════════════════════════════════════════════════
ERRO 11: ✗ Backend node_modules: NÃO ENCONTRADO
═════════════════════════════════════════════════════════════════

O QUE É:
Dependências do backend não foram instaladas.

SOLUÇÃO:
$ cd backend
$ npm install
$ cd ..

Depois inicie:
$ bash scripts/start-backend.sh

═════════════════════════════════════════════════════════════════
ERRO 12: ✗ Frontend node_modules: NÃO ENCONTRADO
═════════════════════════════════════════════════════════════════

O QUE É:
Dependências do frontend não foram instaladas.

SOLUÇÃO:
$ npm install

Depois inicie:
$ bash scripts/start-frontend.sh

═════════════════════════════════════════════════════════════════
PROBLEMA: Porta 5432 já em uso
═════════════════════════════════════════════════════════════════

O QUE É:
Outra aplicação está usando a porta do PostgreSQL.

SOLUÇÃO 1: Ver o que está usando
$ lsof -i :5432

SOLUÇÃO 2: Matar o processo
$ kill -9 [PID]

SOLUÇÃO 3: Se for PostgreSQL anterior
$ brew services stop postgresql@15
$ brew services start postgresql@15

═════════════════════════════════════════════════════════════════
PROBLEMA: Porta 3000 já em uso
═════════════════════════════════════════════════════════════════

O QUE É:
Outra aplicação está usando a porta do Backend.

SOLUÇÃO 1: Ver o que está usando
$ lsof -i :3000

SOLUÇÃO 2: Matar o processo
$ kill -9 [PID]

SOLUÇÃO 3: Se for um Backend anterior
Ctrl+C no terminal que está rodando

═════════════════════════════════════════════════════════════════
PROBLEMA: Porta 5174 já em uso
═════════════════════════════════════════════════════════════════

O QUE É:
Outra aplicação está usando a porta do Frontend.

SOLUÇÃO 1: Ver o que está usando
$ lsof -i :5174

SOLUÇÃO 2: Matar o processo
$ kill -9 [PID]

SOLUÇÃO 3: Se for um Frontend anterior
Ctrl+C no terminal que está rodando

═════════════════════════════════════════════════════════════════
PROBLEMA: Não consegue fazer login
═════════════════════════════════════════════════════════════════

PASSO 1: Verificar se usuário existe
$ bash scripts/diagnose.sh
(veja seção "Usuários cadastrados")

PASSO 2: Se não existe, criar novo usuário
$ bash scripts/test-connection.sh
(executa POST /register automaticamente)

PASSO 3: Ou verificar credenciais
Padrão:
Email: teste@parkmaster.com
Senha: 123456

PASSO 4: Se erro persiste
Recrie o banco:
$ bash scripts/fix.sh
Escolha opção 8: Recriar banco de dados

═════════════════════════════════════════════════════════════════
PROBLEMA: Frontend diz "Banco de Dados desconectado"
═════════════════════════════════════════════════════════════════

O QUE SIGNIFICA:
Frontend não consegue conectar ao backend.

SOLUÇÃO:
1. Verifique se backend está rodando:
   $ bash scripts/diagnose.sh

2. Se não está, inicie:
   $ bash scripts/start-backend.sh

3. Se está mas ainda dá erro:
   Reinicie backend:
   Ctrl+C
   $ bash scripts/start-backend.sh
   Aguarde 15 segundos

4. Aguarde 10 segundos e tente fazer login novamente
   O frontend testa conexão a cada 5 segundos

═════════════════════════════════════════════════════════════════
PROBLEMA: Tudo foi deletado acidentalmente
═════════════════════════════════════════════════════════════════

NÃO PÂNICO! Os arquivos de código estão no Git.

SOLUÇÃO:
1. Restaure do Git:
   $ git checkout .

2. Recrie o banco:
   $ bash scripts/fix.sh
   Escolha opção 8: Recriar banco de dados

3. Reinicie tudo:
   $ bash scripts/start-all.sh

═════════════════════════════════════════════════════════════════
CHECKLIST DE DIAGNÓSTICO
═════════════════════════════════════════════════════════════════

Quando algo não funciona, verifique:

□ PostgreSQL está instalado?
  $ command -v psql

□ PostgreSQL está rodando?
  $ nc -z localhost 5432

□ Banco parkmaster_db existe?
  $ psql -U postgres -h localhost -d parkmaster_db -c "SELECT 1"

□ Backend está rodando?
  $ nc -z localhost 3000

□ Frontend está rodando?
   $ nc -z localhost 5174

□ backend/.env existe?
  $ test -f backend/.env && echo "existe" || echo "não existe"

□ Tabelas foram criadas?
  $ bash scripts/diagnose.sh
  (veja seção [3])

□ Usuários existem?
  $ bash scripts/diagnose.sh
  (veja seção "Usuários cadastrados")

□ Login funciona?
  $ bash scripts/diagnose.sh
  (veja seção [6])

═════════════════════════════════════════════════════════════════
MODO DEBUG
═════════════════════════════════════════════════════════════════

Se nada funciona, use:

1. Diagnóstico visual:
   $ bash scripts/diagnose.sh

2. Teste de conexão:
   $ bash scripts/test-connection.sh

3. Menu de correções:
   $ bash scripts/fix.sh

4. Logs do backend:
   Veja o terminal que está rodando o backend
   (Ctrl+C não fecha, só mostra erro)

5. Verifique a documentação:
   $ less DIAGNOSTIC_GUIDE.md

═════════════════════════════════════════════════════════════════
ÚLTIMA SOLUÇÃO: RESET COMPLETO
═════════════════════════════════════════════════════════════════

Se absolutamente nada funcionar:

1. Para tudo:
   $ bash scripts/stop-all.sh

2. Mate todos os processos:
   $ pkill -f "npm run dev"
   $ pkill -f "node"

3. Pare PostgreSQL:
   $ brew services stop postgresql@15

4. Inicie do zero:
   $ brew services start postgresql@15
   $ bash scripts/start-all.sh

5. Aguarde 30 segundos

6. Execute diagnóstico:
   $ bash scripts/diagnose.sh

═════════════════════════════════════════════════════════════════

Se ainda não funcionar, você pode usar o menu:
$ bash scripts/fix.sh
E escolher as opções na sequência:
1. Diagnóstico
2. Instalar PostgreSQL
3. Iniciar PostgreSQL
4. Iniciar Backend
5. Iniciar Frontend

═════════════════════════════════════════════════════════════════
