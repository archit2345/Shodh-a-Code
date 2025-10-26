#!/bin/bash

echo "🚀 Shodh-a-Code Local Development Setup (Unix/Linux/macOS)"
echo "========================================================"
echo "This setup runs the application locally without Docker"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_info() {
    echo -e "${BLUE}🔍 $1${NC}"
}

# Check if Node.js is installed
print_info "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+."
    echo "📥 Download from: https://nodejs.org/"
    echo "Or use a version manager like nvm:"
    echo "   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash"
    echo "   nvm install 18 && nvm use 18"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version 18+ is required. Current version: $(node -v)"
    echo "Please upgrade Node.js to version 18 or higher"
    exit 1
fi

print_status "Node.js $(node -v) is installed"

# Check if npm is available
if ! command -v npm &> /dev/null; then
    print_error "npm is not available. Please reinstall Node.js."
    exit 1
fi

print_status "npm is available"

# Create environment file if it doesn't exist
if [ ! -f .env ]; then
    print_info "Creating environment configuration..."
    cp env.example .env
    print_status "Environment file created from template"
else
    print_status "Environment file already exists"
fi

# Install backend dependencies
print_info "Installing backend dependencies..."
cd backend
if [ ! -d "node_modules" ]; then
    npm install
    if [ $? -ne 0 ]; then
        print_error "Failed to install backend dependencies"
        exit 1
    fi
else
    print_status "Backend dependencies already installed"
fi

# Install frontend dependencies
print_info "Installing frontend dependencies..."
cd ../frontend
if [ ! -d "node_modules" ]; then
    npm install
    if [ $? -ne 0 ]; then
        print_error "Failed to install frontend dependencies"
        exit 1
    fi
else
    print_status "Frontend dependencies already installed"
fi

cd ..

print_status "All dependencies installed"

# Setup PostgreSQL with Docker (minimal setup)
print_info "Setting up PostgreSQL database..."
docker run --name shodhacode-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=shodhacode -p 5432:5432 -d postgres:15

print_info "Waiting for PostgreSQL to start..."
sleep 10

# Generate Prisma client and run migrations
print_info "Setting up database schema..."
cd backend
npx prisma generate
if [ $? -ne 0 ]; then
    print_error "Failed to generate Prisma client"
    exit 1
fi

npx prisma migrate dev --name init
if [ $? -ne 0 ]; then
    print_error "Failed to run database migrations"
    exit 1
fi

cd ..

print_status "Database setup complete"

echo ""
echo "🎉 Local development setup complete!"
echo ""
echo "📱 To start the application:"
echo ""
echo "1. Start the backend (in one terminal):"
echo "   cd backend"
echo "   npm run start:dev"
echo ""
echo "2. Start the frontend (in another terminal):"
echo "   cd frontend"
echo "   npm run dev"
echo ""
echo "📱 Access your application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:3001"
echo "   API Documentation: http://localhost:3001/api"
echo ""
echo "🔧 Useful commands:"
echo "   Stop database: docker stop shodhacode-postgres"
echo "   Start database: docker start shodhacode-postgres"
echo "   Remove database: docker rm shodhacode-postgres"
echo "   Seed database: cd backend && npm run prisma:seed"
echo ""
echo "Happy coding! 🏆"
