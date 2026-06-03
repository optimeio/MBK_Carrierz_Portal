@echo off
echo Stopping existing Node.js processes...
taskkill /F /IM node.exe
echo.
echo Starting Backend Server...
cd M-server
start cmd /k "npm run dev"
echo.
echo Starting Frontend Server...
cd ../M-client
start cmd /k "npm run dev"
echo.
echo SERVERS RESTARTED. PLEASE TRY DELETING AGAIN.
pause
