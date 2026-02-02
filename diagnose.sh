#!/bin/bash

echo "🔍 Diagnóstico do Park Master"
echo "==============================="
echo ""

echo "1️⃣  Verificando Node.js..."
if command -v node &> /dev/null; then
  echo "✅ Node.js: $(node --version)"
else
  echo "❌ Node.js não está instalado"
fi

echo ""
echo "2️⃣  Verificando npm..."
if command -v npm &> /dev/null; then
  echo "✅ npm: $(npm --version)"
else
  echo "❌ npm não está instalado"
fi

echo ""
echo "3️⃣  Verificando PostgreSQL..."
if command -v psql &> /dev/null; then
  echo "✅ PostgreSQL instalado"
  echo "   Versão: $(psql --version)"
else
  echo "❌ PostgreSQL não está instalado"
  echo "   Para instalar no macOS:"
  echo "   • Com Homebrew: brew install postgresql@15"
  echo "   • Download: https://www.postgresql.org/download/macosx/"
fi

echo ""
echo "4️⃣  Verificando arquivos do projeto..."
if [ -f "backend/.env" ]; then
  echo "✅ backend/.env existe"
else
  echo "❌ backend/.env não existe"
fi

if [ -f "backend/package.json" ]; then
  echo "✅ backend/package.json existe"
else
  echo "❌ backend/package.json não existe"
fi

echo ""
echo "5️⃣  Testando porta 3000..."
if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
  echo "❌ Porta 3000 já está em uso"
  echo "   Processo: $(lsof -i :3000 | tail -1)"
else
  echo "✅ Porta 3000 está disponível"
fi

echo ""
echo "==============================="
echo "Próximos passos:"
echo "1. Instale PostgreSQL"
echo "2. Execute: cd backend && npm install"
echo "3. Configure DATABASE_URL no .env"
echo "4. Execute: npm run dev"
echo ""
