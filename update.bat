@echo off
rem Gets the latest GuitarKnight from GitHub, rebuilds it, and opens it.
rem Double-click this file, or run it from the GuitarKnight folder.
cd /d "%~dp0"

echo Getting the latest version...
git checkout main || goto fail
git pull || goto fail

echo Installing what the build needs...
call npm install || goto fail

echo Building...
call npm run build || goto fail

echo.
echo Done. Opening dist\index.html
start "" "dist\index.html"
pause
exit /b 0

:fail
echo.
echo Something went wrong - the message above says what.
pause
exit /b 1
