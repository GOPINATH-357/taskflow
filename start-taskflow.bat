@echo off
setlocal EnableExtensions
title TaskFlow launcher
cd /d "%~dp0"

rem ============ settings (edit if your MySQL login is different) ============
set DB_USER=root
set DB_PASSWORD=root
set BACKEND_PORT=8081
set FRONTEND_PORT=5174
rem ===========================================================================

echo.
echo  TaskFlow - local start
echo  ----------------------

rem ---- 1. required tools ----
where java >nul 2>&1 || ( echo [ERROR] Java 17 or newer is not installed or not in PATH. & goto :fail )
where node >nul 2>&1 || ( echo [ERROR] Node.js is not installed or not in PATH. & goto :fail )
where npm  >nul 2>&1 || ( echo [ERROR] npm is not installed or not in PATH. & goto :fail )

rem ---- 2. MySQL on port 3306 (starts the Docker one from docker-compose.yml if nothing is listening) ----
netstat -ano | findstr /R /C:":3306 .*LISTENING" >nul
if not errorlevel 1 goto dbok
where docker >nul 2>&1
if errorlevel 1 goto nodb
echo [..] MySQL not running - starting it with Docker...
docker compose up -d
if errorlevel 1 goto fail
echo [..] Waiting for MySQL to accept connections...
set /a n=0
:waitdb
netstat -ano | findstr /R /C:":3306 .*LISTENING" >nul
if not errorlevel 1 goto dbwarm
set /a n+=1
if %n% GEQ 40 goto dbtimeout
timeout /t 3 /nobreak >nul
goto waitdb
:dbwarm
timeout /t 15 /nobreak >nul
goto dbdone
:nodb
echo [ERROR] MySQL is not running on port 3306 and Docker is not installed.
echo         Start your MySQL service first, then run this file again.
goto fail
:dbtimeout
echo [ERROR] MySQL did not start in time.
goto fail
:dbok
echo [OK] MySQL is running on port 3306
:dbdone

rem ---- 3. backend jar (built once with Maven if it is missing) ----
if not exist "backend\target\taskflow-backend-1.0.0.jar" (
  where mvn >nul 2>&1 || ( echo [ERROR] backend jar not found and Maven is not installed to build it. & goto :fail )
  echo [..] Building backend...
  pushd backend
  call mvn -q -DskipTests package
  if errorlevel 1 ( popd & goto :fail )
  popd
)

rem ---- 4. frontend packages (first run only) ----
if not exist "frontend\node_modules" (
  echo [..] Installing frontend packages - first run only...
  pushd frontend
  call npm install
  if errorlevel 1 ( popd & goto :fail )
  popd
)

rem ---- 5. start both servers in their own windows (they inherit these variables) ----
set CORS_ORIGINS=http://localhost:5173,http://localhost:5174,http://localhost:5175
set VITE_API_URL=http://localhost:%BACKEND_PORT%/api
echo [..] Starting backend on port %BACKEND_PORT%...
start "TaskFlow Backend" /D "%~dp0backend" cmd /k java -jar target\taskflow-backend-1.0.0.jar --server.port=%BACKEND_PORT%

echo [..] Starting frontend on port %FRONTEND_PORT%...
start "TaskFlow Frontend" /D "%~dp0frontend" cmd /k npm run dev -- --port %FRONTEND_PORT% --strictPort

rem ---- 6. wait for the backend, then open the browser ----
set /a t=0
:waitapi
netstat -ano | findstr /R /C:":%BACKEND_PORT% .*LISTENING" >nul
if not errorlevel 1 goto apiup
set /a t+=1
if %t% GEQ 45 goto slowapi
timeout /t 2 /nobreak >nul
goto waitapi
:slowapi
echo [WARN] Backend is taking long - check the TaskFlow Backend window for errors.
goto openbrowser
:apiup
echo [OK] Backend is up
:openbrowser
timeout /t 3 /nobreak >nul
start "" http://localhost:%FRONTEND_PORT%
echo.
echo  TaskFlow is running:  http://localhost:%FRONTEND_PORT%
echo  To stop everything run stop-taskflow.bat
echo.
endlocal
exit /b 0

:fail
echo.
echo  Start failed - see the message above.
pause
endlocal
exit /b 1
