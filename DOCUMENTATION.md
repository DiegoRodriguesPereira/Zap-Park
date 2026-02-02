# 📚 Guias e Documentação - Park Master

Documentação focada no ambiente local (sem Docker).

## 🚀 Início Rápido
- Leia [LOCAL_SETUP.md](LOCAL_SETUP.md) para preparar o ambiente.
- Use os scripts em `scripts/` para subir tudo:
	- `bash scripts/start-postgres.sh`
	- `bash scripts/start-backend.sh`
	- `bash scripts/start-frontend.sh`
- Acesse: http://localhost:5174

## 📖 Guias Disponíveis
| Guia | Descrição |
|------|-----------|
| [README.md](README.md) | Visão geral do projeto |
| [LOCAL_SETUP.md](LOCAL_SETUP.md) | Setup local passo a passo |
| [SETUP_COMPLETE.md](SETUP_COMPLETE.md) | Resumo técnico do que foi implementado |
| [POSTGRES_SETUP.md](POSTGRES_SETUP.md) | Instalação e troubleshooting do PostgreSQL |
| [HOMOLOG_GUIDE.md](HOMOLOG_GUIDE.md) | Guia de homologação |
| [backend/README.md](backend/README.md) | Detalhes do backend |

## 🔧 Scripts úteis
```bash
# Banco de dados local
bash scripts/start-postgres.sh

# Backend
bash scripts/start-backend.sh

# Frontend
bash scripts/start-frontend.sh
```

## 🌐 Endpoints locais
- Frontend: http://localhost:5174
- API: http://localhost:3000
- Health: http://localhost:3000/health

## 🆘 Ajuda rápida
- Banco não conecta: confira [POSTGRES_SETUP.md](POSTGRES_SETUP.md)
- Portas em uso: finalize processos em 3000/5174 e tente novamente
- Logs: `/tmp/backend.log` e `/tmp/frontend.log` (se os scripts redirecionarem)

## 📌 Última atualização
- Data: 27 de janeiro de 2026
- Status: Ambiente local sem Docker
