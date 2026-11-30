@echo off
cd /d "%~dp0"
py -3.11 -m venv .venv
if errorlevel 1 (
  echo Python 3.11 is required. Install Python 3.11 64-bit and retry.
  pause
  exit /b 1
)
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
if errorlevel 1 goto :fail
python -m pip install -r requirements.txt
if errorlevel 1 goto :fail
echo.
echo Setup completed. Install FFmpeg if needed: winget install --id Gyan.FFmpeg -e
echo After FFmpeg installation, restart terminal or VS Code.
pause
exit /b 0
:fail
echo Setup failed. See error messages above.
pause
exit /b 1
