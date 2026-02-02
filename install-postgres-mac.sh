#!/bin/bash

# Script para instalar PostgreSQL no macOS
# Requer Homebrew já instalado

echo "🚀 Instalando PostgreSQL no macOS..."
echo ""

# Verificar se Homebrew está instalado
if ! command -v brew &> /dev/null; then
    echo "❌ Homebrew não encontrado"
    echo "Instale o Homebrew primeiro:"
    echo '/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"'
    exit 1
fi

echo "1️⃣  Instalando PostgreSQL..."
brew install postgresql@15

echo ""
echo "2️⃣  Iniciando PostgreSQL..."
brew services start postgresql@15

echo ""
echo "3️⃣  Aguardando PostgreSQL iniciar..."
sleep 3

echo ""
echo "4️⃣  Criando banco de dados..."
createdb parkmaster_db 2>/dev/null || true

echo ""
echo "5️⃣  Verificando conexão..."
if psql -d parkmaster_db -c "SELECT version();" > /dev/null 2>&1; then
    echo "✅ PostgreSQL instalado e funcionando!"
    echo ""
    echo "Detalhes:"
    echo "• Host: localhost"
    echo "• Porta: 5432"
    echo "• Banco: parkmaster_db"
    echo "• Usuário: $(whoami)"
    echo ""
    echo "Para iniciar o backend:"
    echo "cd backend && npm run dev"
else
    echo "❌ Erro ao conectar com PostgreSQL"
fi
