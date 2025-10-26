@echo off
echo 🧪 Testing Shodh-a-Code Platform...

REM Wait for services to be ready
echo ⏳ Waiting for services to be ready...
timeout /t 5 /nobreak >nul

echo.
echo 🔍 Testing Basic Endpoints:

REM Test Frontend
curl -s -o nul -w "Testing Frontend Homepage... " http://localhost:3000
if %errorlevel% equ 0 (
    echo ✅ PASS
) else (
    echo ❌ FAIL
)

REM Test Backend
curl -s -o nul -w "Testing Backend Health... " http://localhost:3001
if %errorlevel% equ 0 (
    echo ✅ PASS
) else (
    echo ❌ FAIL
)

REM Test API Documentation
curl -s -o nul -w "Testing API Documentation... " http://localhost:3001/api
if %errorlevel% equ 0 (
    echo ✅ PASS
) else (
    echo ❌ FAIL
)

echo.
echo 🔍 Testing API Endpoints:

REM Test User Creation
echo Testing User Creation...
curl -s -o nul -w "HTTP " -X POST -H "Content-Type: application/json" -d "{\"username\":\"testuser\"}" http://localhost:3001/users
echo.

REM Test Contest Listing
echo Testing Contest Listing...
curl -s -o nul -w "HTTP " http://localhost:3001/contests
echo.

echo.
echo 🔍 Testing Docker Availability:

REM Check Docker
docker info >nul 2>&1
if %errorlevel% equ 0 (
    echo Docker availability: ✅ Available
) else (
    echo Docker availability: ❌ Not Available
)

echo.
echo 🔍 Testing Database Connection:

REM Test database connection
docker-compose exec backend npx prisma db pull >nul 2>&1
if %errorlevel% equ 0 (
    echo Database connection: ✅ Connected
) else (
    echo Database connection: ❌ Failed
)

echo.
echo 📊 System Status Summary:
echo ==========================

REM Check services
for %%s in (postgres backend frontend) do (
    docker-compose ps %%s | findstr "Up" >nul
    if %errorlevel% equ 0 (
        echo %%s: ✅ Running
    ) else (
        echo %%s: ❌ Not Running
    )
)

echo.
echo 🎯 Next Steps:
echo 1. Visit http://localhost:3000 to access the frontend
echo 2. Visit http://localhost:3001/api to view API documentation
echo 3. Create a contest and add problems
echo 4. Test code submission and execution
echo 5. Check the leaderboard functionality

echo.
echo 🏆 Testing complete!
pause
