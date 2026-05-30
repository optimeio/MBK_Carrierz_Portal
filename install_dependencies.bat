@echo off
echo Setting up Node.js environment...
set "PATH=C:\Program Files\nodejs;%PATH%"

echo Installing Root Dependencies...
call npm install --legacy-peer-deps --no-audit --no-fund --loglevel=error

echo Installing Backend Dependencies...
cd M-server
call npm install --legacy-peer-deps --no-audit --no-fund --loglevel=error
cd ..

echo Installing Frontend Dependencies...
cd M-client
call npm install --legacy-peer-deps --no-audit --no-fund --loglevel=error
cd ..

echo.
echo All dependencies installed successfully!
echo You can now run start_dev.bat
pause
