@echo off
cd /d "%~dp0"
title RevisionDev
where py >nul 2>nul && (set "PY=py -3") || (where python >nul 2>nul && (set "PY=python") || set "PY=")
if defined PY %PY% -c "import sys; sys.exit(sys.version_info < (3, 9))" >nul 2>nul || set "PY="
if defined PY goto lancer

echo Python 3 est absent. Installation automatique avec winget...
where winget >nul 2>nul || goto manuel
winget install --id Python.Python.3.13 -e --accept-source-agreements --accept-package-agreements
rem winget met a jour le PATH des nouvelles fenetres seulement : on cherche donc Python a son emplacement.
if exist "%LOCALAPPDATA%\Programs\Python\Python313\python.exe" set PY="%LOCALAPPDATA%\Programs\Python\Python313\python.exe"
if not defined PY if exist "%ProgramFiles%\Python313\python.exe" set PY="%ProgramFiles%\Python313\python.exe"
if defined PY goto lancer

:manuel
echo.
echo Installez Python 3.9 ou plus recent depuis https://www.python.org/downloads/ (cochez "Add python.exe to PATH"),
echo puis relancez ce fichier.
pause
exit /b 1

:lancer
%PY% server.py %*
if errorlevel 1 pause
