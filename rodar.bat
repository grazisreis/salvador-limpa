@echo off
chcp 65001 >nul
cd /d "%~dp0"

if not exist node_modules (
  echo.
  echo Instalando dependencias (pode levar alguns minutos)...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo Falha na instalacao. Tentando novamente com o mirror...
    call npm install --no-audit --no-fund --registry=https://registry.npmmirror.com
  )
)

if not exist node_modules (
  echo.
  echo Nao foi possivel instalar as dependencias. Verifique sua conexao.
  pause
  exit /b 1
)

echo.
echo Iniciando Salvador Limpa em http://localhost:5173
echo Pressione Ctrl+C para encerrar.
echo.
call npm run dev
pause
