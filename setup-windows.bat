@echo off
echo 🚀 Shodh-a-Code Platform Setup for Windows
echo ==========================================

REM Check if running as administrator
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  Warning: Not running as administrator. Some operations may require elevated privileges.
    echo.
)

REM Check if Docker is installed
echo 🔍 Checking Docker installation...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed. Please install Docker Desktop for Windows.
    echo 📥 Download from: https://www.docker.com/products/docker-desktop/
    echo.
    echo After installation, restart this script.
    pause
    exit /b 1
)

echo ✅ Docker is installed

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker Desktop and try again.
    echo.
    echo 1. Start Docker Desktop from Start Menu
    echo 2. Wait for Docker to fully start (green icon in system tray)
    echo 3. Run this script again
    pause
    exit /b 1
)

echo ✅ Docker is running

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

REM Install dependencies
echo 📦 Installing dependencies...

REM Backend dependencies
echo Installing backend dependencies...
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
cd ..

REM Frontend dependencies
echo Installing frontend dependencies...
cd frontend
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

REM Setup database
echo 🗄️  Setting up database...
docker-compose up -d postgres

echo ⏳ Waiting for PostgreSQL to start...
timeout /t 15 /nobreak >nul

REM Generate Prisma client
echo 🔧 Generating Prisma client...
cd backend
npx prisma generate
if %errorlevel% neq 0 (
    echo ❌ Failed to generate Prisma client
    pause
    exit /b 1
)

REM Run database migrations
echo 🗄️  Running database migrations...
npx prisma migrate dev --name init
if %errorlevel% neq 0 (
    echo ❌ Failed to run database migrations
    pause
    exit /b 1
)

cd ..

echo ✅ Database setup complete

REM Start all services
echo 🚀 Starting all services...
docker-compose up -d

echo ⏳ Waiting for services to be ready...
timeout /t 20 /nobreak >nul

REM Check service status
echo 🔍 Checking service status...

REM Check PostgreSQL
docker-compose exec postgres pg_isready -U postgres >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ PostgreSQL is ready
) else (
    echo ❌ PostgreSQL is not ready
)

REM Check Backend
curl -s http://localhost:3001 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend is ready
) else (
    echo ❌ Backend is not ready
)

REM Check Frontend
curl -s http://localhost:3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Frontend is ready
) else (
    echo ❌ Frontend is not ready
)

echo.
echo 🎉 Setup complete!
echo.
echo 📱 Access your application:
echo    Frontend: http://localhost:3000
echo    Backend API: http://localhost:3001
echo    API Documentation: http://localhost:3001/api
echo.
echo 🔧 Useful commands:
echo    View logs: docker-compose logs -f
echo    Stop services: docker-compose down
echo    Restart services: docker-compose restart
echo    Seed database: docker-compose exec backend npm run prisma:seed
echo.
echo 📊 To seed the database with sample data:
echo    docker-compose exec backend npm run prisma:seed
echo.
echo Happy coding! 🏆
pause
