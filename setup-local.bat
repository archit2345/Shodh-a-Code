@echo off
echo 🚀 Shodh-a-Code Local Development Setup (Windows)
echo ================================================
echo This setup runs the application locally without Docker
echo.

REM Check if Node.js is installed
echo 🔍 Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+.
    echo 📥 Download from: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js is installed

REM Check if npm is available
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ npm is not available. Please reinstall Node.js.
    pause
    exit /b 1
)

echo ✅ npm is available

REM Create environment file if it doesn't exist
if not exist .env (
    echo 📝 Creating environment configuration...
    copy env.example .env
    echo ✅ Environment file created from template
) else (
    echo ✅ Environment file already exists
)

REM Install backend dependencies
echo 📦 Installing backend dependencies...
cd backend
if not exist node_modules (
    npm install
    if %errorlevel% neq 0 (
        echo ❌ Failed to install backend dependencies
        pause
        exit /b 1
    )
) else (
    echo ✅ Backend dependencies already installed
)

REM Install frontend dependencies
echo 📦 Installing frontend dependencies...
cd ..\frontend
if not exist node_modules (
    npm install
    if %errorlevel% neq 0 (
        echo ❌ Failed to install frontend dependencies
        pause
        exit /b 1
    )
) else (
    echo ✅ Frontend dependencies already installed
)

cd ..

echo ✅ All dependencies installed

REM Setup PostgreSQL with Docker (minimal setup)
echo 🗄️  Setting up PostgreSQL database...
docker run --name shodhacode-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=shodhacode -p 5432:5432 -d postgres:15

echo ⏳ Waiting for PostgreSQL to start...
timeout /t 10 /nobreak >nul

REM Generate Prisma client and run migrations
echo 🔧 Setting up database schema...
cd backend
npx prisma generate
if %errorlevel% neq 0 (
    echo ❌ Failed to generate Prisma client
    pause
    exit /b 1
)

npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo ❌ Failed to run database migrations
    pause
    exit /b 1
)

cd ..

echo ✅ Database setup complete

echo.
echo 🎉 Local development setup complete!
echo.
echo 📱 To start the application:
echo.
echo 1. Start the backend (in one terminal):
echo    cd backend
echo    npm run start:dev
echo.
echo 2. Start the frontend (in another terminal):
echo    cd frontend
echo    npm run dev
echo.
echo 📱 Access your application:
echo    Frontend: http://localhost:3000
echo    Backend API: http://localhost:3001
echo    API Documentation: http://localhost:3001/api
echo.
echo 🔧 Useful commands:
echo    Stop database: docker stop shodhacode-postgres
echo    Start database: docker start shodhacode-postgres
echo    Remove database: docker rm shodhacode-postgres
echo    Seed database: cd backend && npm run prisma:seed
echo.
echo Happy coding! 🏆
pause
