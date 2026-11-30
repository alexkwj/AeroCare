@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo [AeroCare] Python 3.11 virtual environment setup...
py -3.11 --version >nul 2>&1
if errorlevel 1 (
  echo Python 3.11 was not found. Install Python 3.11 64-bit from python.org.
  pause
  exit /b 1
)
if not exist ".venv\Scripts\python.exe" (
  py -3.11 -m venv .venv
  if errorlevel 1 goto :fail
)
".venv\Scripts\python.exe" -m pip install --upgrade pip
if errorlevel 1 goto :fail
".venv\Scripts\python.exe" -m pip install -r requirements.txt
if errorlevel 1 goto :fail
where ffmpeg >nul 2>&1
if errorlevel 1 (
  echo.
  echo [NOTICE] FFmpeg not found.
  echo Install via: winget install --id Gyan.FFmpeg -e
  echo Restart VS Code or CMD after installation.
)
echo.
echo Installation finished. Run run_windows.bat next.
pause
exit /b 0
:fail
echo.
echo Setup failed. Read the error above.
pause
exit /b 1
