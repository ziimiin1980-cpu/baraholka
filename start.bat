@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
set "PGCLIENTENCODING=UTF8"
set "LC_MESSAGES=C"
set "LANG=C"

set "NODE_EXE=portable\node\node.exe"
if not exist "%NODE_EXE%" set "NODE_EXE=node"

set "PG_BIN=portable\pgsql\bin"
set "PGDATA=portable\pgdata"

if exist "%PG_BIN%\pg_ctl.exe" (
  set "PGHOST=127.0.0.1"
  set "PGPORT=5433"
  set "PGDATABASE=baraholka"
  set "PGUSER=postgres"
  set "PGPASSWORD="

  if not exist "%PGDATA%\PG_VERSION" (
    echo Первый запуск: создаю базу данных...
    "%PG_BIN%\initdb.exe" -D "%PGDATA%" -U postgres -A trust -E UTF8 --locale=C
    if errorlevel 1 goto error

    echo Запускаю PostgreSQL...
    "%PG_BIN%\pg_ctl.exe" -D "%PGDATA%" -o "-p 5433 -h 127.0.0.1" -l "portable\pg.log" -w start
    if errorlevel 1 goto error

    "%PG_BIN%\createdb.exe" -h 127.0.0.1 -p 5433 -U postgres baraholka
    if errorlevel 1 goto error

    "%PG_BIN%\psql.exe" -h 127.0.0.1 -p 5433 -U postgres -d baraholka -f "database\schema.sql"
    if errorlevel 1 goto error

    "%PG_BIN%\psql.exe" -h 127.0.0.1 -p 5433 -U postgres -d baraholka -f "database\seed.sql"
    if errorlevel 1 goto error
  ) else (
    "%PG_BIN%\pg_ctl.exe" -D "%PGDATA%" status >nul 2>&1
    if errorlevel 1 (
      "%PG_BIN%\pg_ctl.exe" -D "%PGDATA%" -o "-p 5433 -h 127.0.0.1" -l "portable\pg.log" -w start
      if errorlevel 1 goto error
    )
  )
)

if not exist "%NODE_EXE%" (
  echo Не найден Node.js.
  echo Положите node.exe в portable\node или установите Node.js.
  pause
  exit /b 1
)

if not exist "node_modules\express\package.json" (
  echo Не найдены зависимости проекта.
  echo Выполните на компьютере с Node.js команду: npm install
  pause
  exit /b 1
)

echo Запускаю сайт...
start "Tolkuchka Server" /min "%NODE_EXE%" server.js
ping -n 3 127.0.0.1 >nul
start "" "http://localhost:3000"
exit /b 0

:error
echo.
echo Не удалось запустить PostgreSQL. Проверьте portable\pg.log.
pause
exit /b 1
