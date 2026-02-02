# Park Master - SaaS Multitenant

Aplicacao completa de gestao de estacionamentos com multi-tenant, painel operacional, suporte e super admin.

---

## Stack
- Frontend: React + Vite + TypeScript (Tailwind utility classes)
- Backend: Node.js + Express + TypeScript, PostgreSQL
- Auth: JWT + bcrypt (MFA placeholder no frontend)

---

## Credenciais de teste
- Super Admin: `superadmin@parkmaster.com` / `ParkSuper@2026` (aceita qualquer MFA de 6 digitos)

---

## Como rodar (local)
```bash
# 1) Banco
bash scripts/start-postgres.sh

# 2) Backend (porta 3000)
bash scripts/start-backend.sh

# 3) Frontend (porta 5174)
bash scripts/start-frontend.sh

# Acessar
http://localhost:5174
```

Scripts alternativos em `scripts/start-all.sh` e `scripts/stop-all.sh`.

---

## Recursos principais
- Super Admin: criar/duplicar tenants, navegar e entrar em qualquer cliente, abrir suporte/ajustes rapidamente.
- Portal de Suporte: impersonacao controlada para diagnosticar clientes.
- Operacao de Patio: check-in de veiculos, ocupacao por lote, checkout libera vaga.
- Dashboard e Financeiro: visoes de performance e cobrancas (em evolucao).
- Configuracoes do Tenant: dados corporativos, tema/branding, ticketConfig, modulos, lotes, categorias, tarifas.
- Gestao de Usuarios: criar/editar por tenant, papeis (dev/support/manager/attendant), reset de senha.
- Vendas/Institucional: landing comercial opcional (`VITE_INSTITUCIONAL=1`).

---

## APIs principais
- POST `/api/auth/login` -> token JWT + user (id, role, tenantId)
- Tenants: GET/POST/PUT `/api/tenants/:id`
- Usuarios: GET `/api/users/:tenantId`, POST/PUT/DELETE `/api/users/:id`
- Vehicle records: GET/POST `/api/tenants/:id/vehicle-records`, PUT `/api/tenants/:id/vehicle-records/:recordId`
- Pagamentos: rotas em `backend/src/routes/paymentRoutes.ts` (PayPal em progresso)

---

## Estrutura
```
components/        # React (views, SuperAdmin, SupportPortal, etc.)
backend/           # API Express/TS, rotas, controllers, services
scripts/           # start/stop/diagnose helpers
docs/              # Recursos e definicoes tecnicas (MD -> PDF)
```

---

## Documentacao adicional
- [LOCAL_SETUP.md](LOCAL_SETUP.md) – setup local detalhado
- [docs/recursos-aplicacao.md](docs/recursos-aplicacao.md) – resumo funcional
- [docs/definicoes-tecnicas.md](docs/definicoes-tecnicas.md) – arquitetura, APIs, dependencias

---

## Suporte e contribuicao
- Issues e PRs sao bem-vindos.
- Para diagnosticos locais, use `scripts/diagnose.sh` ou `scripts/test-connection.sh`.
