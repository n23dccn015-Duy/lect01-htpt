@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
node -e "process.exit(Number(process.versions.node.split('.')[0]) < 18 ? 1 : 0)" >nul 2>&1
if errorlevel 1 (
    echo Chua tim thay Node.js. Vui long cai Node.js phien ban 18 tro len.
    echo Link: https://nodejs.org/
    pause
    exit /b 1
)
set "PORT=3000"
set "SIMULATED_LATENCY_MS=800"
echo ===============================
echo LAB 01 - LATENCY HIDING
echo Nhan Ctrl+C de dung server.
echo ===============================
node "code\server.js" --open
if errorlevel 1 (
    pause
    exit /b 1
)
endlocal
