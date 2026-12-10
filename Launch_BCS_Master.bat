@echo off
cd /d "%~dp0"
echo Starting BCS & PSC Master Agent from E:\BCS...
"C:\Users\shaid\AppData\Local\Programs\Python\Python312\python.exe" "%~dp0launcher.py"
if errorlevel 1 (
  echo.
  echo [ERROR] Failed to start. Check launcher_log.txt.
  pause
)
