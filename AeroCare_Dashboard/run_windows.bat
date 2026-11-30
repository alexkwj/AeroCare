@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  echo Missing environment. Run install_windows.bat first.
  pause
  exit /b 1
)
".venv\Scripts\python.exe" server.py
if errorlevel 1 (
  echo.
  echo Server stopped with an error.
  pause
)
