@echo off
echo Stopping existing Node.js processes...
taskkill /F /IM node.exe
echo.
echo Starting Backend Server...
cd backend
start cmd /k "npm run dev"
echo.
echo Starting Frontend Server...
cd ../frontend
start cmd /k "npm run dev"
echo.
echo SERVERS RESTARTED. PLEASE TRY DELETING AGAIN.
pause
