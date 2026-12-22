@echo off
setlocal
title ECU Signals & Systems Lab - Launcher

set "ROOT_DIR=%~dp0"
set "BACKEND_DIR=%ROOT_DIR%bonus\backend"
set "FRONTEND_DIR=%ROOT_DIR%bonus\frontend"

echo ==================================================
echo   ECU Signals ^& Systems Lab - Starting Services
echo ==================================================

REM --- Check / setup Backend virtual environment ---
if not exist "%BACKEND_DIR%\.venv\Scripts\python.exe" (
    echo [Backend] Creating virtual environment and installing dependencies...
    pushd "%BACKEND_DIR%"
    where uv >nul 2>&1
    if %errorlevel%==0 (
        uv venv .venv
        uv pip install --python .venv\Scripts\python.exe -r requirements.txt
    ) else (
        python -m venv .venv
        .venv\Scripts\python.exe -m pip install -r requirements.txt
    )
    popd
)

REM --- Check / setup Frontend node_modules ---
if not exist "%FRONTEND_DIR%\node_modules" (
    echo [Frontend] Installing npm packages...
    pushd "%FRONTEND_DIR%"
    call npm install
    popd
)

REM --- Launch FastAPI Backend ---
echo [1/2] Launching FastAPI Backend on http://127.0.0.1:8001 ...
start "ECU Signal Lab - Backend (FastAPI)" cmd /k "cd /d "%BACKEND_DIR%" && .venv\Scripts\python.exe -m uvicorn main:app --reload --port 8001"

REM --- Launch React + Vite Frontend ---
echo [2/2] Launching React Frontend on http://localhost:5173 ...
start "ECU Signal Lab - Frontend (Vite)" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev"

REM --- Open Dashboard in Browser ---
timeout /t 3 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo Both servers are running in separate windows.
echo Close those windows to stop the servers.
endlocal
