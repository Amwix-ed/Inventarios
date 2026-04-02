#!/bin/bash

echo "========================================"
echo "SISTEMA DE INVENTARIO - INICIO RAPIDO"
echo "========================================"
echo ""

echo "[1/5] Verificando Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ ERROR: Node.js no está instalado"
    echo "Descarga Node.js desde: https://nodejs.org"
    exit 1
fi
echo "✅ OK - Node.js instalado"
echo ""

echo "[2/5] Verificando dependencias del servidor..."
cd server
if [ ! -d "node_modules" ]; then
    echo "Instalando dependencias del servidor..."
    npm install
fi
echo "✅ OK - Dependencias instaladas"
echo ""

echo "[3/5] Verificando archivo .env..."
if [ ! -f ".env" ]; then
    echo "Creando archivo .env..."
    cp .env.example .env
    echo "✅ OK - Archivo .env creado"
else
    echo "✅ OK - Archivo .env existe"
fi
echo ""

echo "[4/5] Verificando conexión a MySQL..."
echo "Ejecutando test de conexión..."
node test-connection.js
if [ $? -ne 0 ]; then
    echo ""
    echo "========================================"
    echo "❌ ERROR: No se pudo conectar a MySQL"
    echo "========================================"
    echo ""
    echo "SOLUCIÓN:"
    echo "1. Abre XAMPP Control Panel"
    echo "2. Inicia MySQL (botón Start)"
    echo "3. Espera a que se ponga verde"
    echo "4. Ejecuta este script nuevamente"
    echo ""
    exit 1
fi
echo ""

echo "[5/5] Iniciando servidor backend..."
echo ""
echo "========================================"
echo "SERVIDOR INICIANDO..."
echo "========================================"
echo ""
echo "⚠️  IMPORTANTE:"
echo "- NO CIERRES ESTA VENTANA"
echo "- El servidor debe estar corriendo"
echo "- Abre OTRA terminal para el frontend"
echo ""
echo "Para iniciar el frontend:"
echo "1. Abre una NUEVA terminal"
echo "2. Ejecuta: npm run dev"
echo "3. Abre: http://localhost:5173"
echo ""
echo "========================================"
echo ""

node server.js
