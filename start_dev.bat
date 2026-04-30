@echo off
echo ===================================================
echo   mbkcarrierz LOCAL DEVELOPMENT SERVER
echo ===================================================
echo.
echo Setting up environment...
set "PATH=C:\Program Files\nodejs;%PATH%"

:: Set Backend Port
set PORT=5000

:: Clear NEXT_PUBLIC_API_URL so Next.js uses local rewrites to backend (http://localhost:5000)
set NEXT_PUBLIC_API_URL=

echo Starting Backend and Frontend concurrently...
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo.
call npm run dev
pause
