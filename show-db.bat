@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "PGCLIENTENCODING=UTF8"
set "LC_MESSAGES=C"
set "LANG=C"
set "PGPASSWORD="

if not exist "portable\pgsql\bin\psql.exe" (
  echo Портативный PostgreSQL не найден.
  pause
  exit /b 1
)

if not exist "portable\pgdata\PG_VERSION" (
  echo База ещё не создана. Сначала запустите start.bat.
  pause
  exit /b 1
)

"portable\pgsql\bin\pg_ctl.exe" -D "portable\pgdata" status >nul 2>&1
if errorlevel 1 (
  "portable\pgsql\bin\pg_ctl.exe" -D "portable\pgdata" -o "-p 5433 -h 127.0.0.1" -l "portable\pg.log" -w start
)

echo.
echo === Таблицы ===
"portable\pgsql\bin\psql.exe" -h 127.0.0.1 -p 5433 -U postgres -d baraholka -c "\dt"
echo.
echo === Структура ads ===
"portable\pgsql\bin\psql.exe" -h 127.0.0.1 -p 5433 -U postgres -d baraholka -c "\d ads"
echo.
echo === Примеры запросов ===
"portable\pgsql\bin\psql.exe" -h 127.0.0.1 -p 5433 -U postgres -d baraholka -f "database\queries.sql"

pause
