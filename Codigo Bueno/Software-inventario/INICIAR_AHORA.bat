@echo off
echo ========================================
echo SISTEMA DE INVENTARIO - INICIO RAPIDO
echo ========================================
echo.

echo [1/5] Verificando Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js no esta instalado
    echo Descarga Node.js desde: https://nodejs.org
    pause
    exit /b 1
)
echo OK - Node.js instalado
echo.

echo [2/5] Verificando dependencias del servidor...
cd server
if not exist node_modules (
    echo Instalando dependencias del servidor...
    call npm install
)
echo OK - Dependencias instaladas
echo.

echo [3/5] Verificando archivo .env...
if not exist .env (
    echo Creando archivo .env...
    copy .env.example .env
    echo OK - Archivo .env creado
) else (
    echo OK - Archivo .env existe
)
echo.

echo [4/5] Verificando conexion a MySQL...
echo Ejecutando test de conexion...
node test-connection.js
if errorlevel 1 (
    echo.
    echo ========================================
    echo ERROR: No se pudo conectar a MySQL
    echo ========================================
    echo.
    echo SOLUCION:
    echo 1. Abre XAMPP Control Panel
    echo 2. Inicia MySQL (boton Start)
    echo 3. Espera a que se ponga verde
    echo 4. Ejecuta este script nuevamente
    echo.
    pause
    exit /b 1
)
echo.

echo [5/5] Iniciando servidor backend...
echo.
echo ========================================
echo SERVIDOR INICIANDO...
echo ========================================
echo.
echo IMPORTANTE:
echo - NO CIERRES ESTA VENTANA
echo - El servidor debe estar corriendo
echo - Abre OTRA terminal para el frontend
echo.
echo Para iniciar el frontend:
echo 1. Abre una NUEVA terminal
echo 2. Ejecuta: npm run dev
echo 3. Abre: http://localhost:5173
echo.
echo ========================================
echo.

node server.js
