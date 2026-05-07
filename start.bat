@echo off
title Barber HQ Server
echo.
echo  ==========================================
echo    BARBER HQ - Starting...
echo  ==========================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo  ERROR: Node.js is not installed!
  echo  Please download it from: https://nodejs.org
  echo  Then run this file again.
  pause
  exit
)

echo  Installing dependencies...
call npm install --silent
echo.
echo  Server is running!
echo.
echo  Barber App : http://localhost:3000/barber
echo  Owner App  : http://localhost:3000/owner
echo.
echo  Open one of the links above in your browser.
echo  Keep this window open while using the app.
echo  Press Ctrl+C to stop the server.
echo.
node server.js
pause
