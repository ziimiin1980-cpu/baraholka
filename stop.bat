@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo Останавливаю сайт...
for /f "tokens=5" %%P in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do (
  taskkill /PID %%P /F >nul 2>&1
)

if exist "portable\pgsql\bin\pg_ctl.exe" (
  if exist "portable\pgdata\PG_VERSION" (
    "portable\pgsql\bin\pg_ctl.exe" -D "portable\pgdata" stop -m fast >nul 2>&1
  )
)

echo Готово. Можно закрывать окно.
pause
