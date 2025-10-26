#!/bin/bash

echo "🚀 Shodh-a-Code Platform Setup for Unix/Linux/macOS"
echo "=================================================="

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

# Check if running as root (not recommended for development)
if [ "$EUID" -eq 0 ]; then
    print_warning "Running as root is not recommended for development"
    echo "Consider running as a regular user with sudo privileges"
fi

# Check if Docker is installed
print_info "Checking Docker installation..."
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker."
    echo "📥 Installation instructions:"
    echo "   Ubuntu/Debian: https://docs.docker.com/engine/install/ubuntu/"
    echo "   CentOS/RHEL: https://docs.docker.com/engine/install/centos/"
    echo "   macOS: https://docs.docker.com/desktop/mac/install/"
    echo "   Or use: curl -fsSL https://get.docker.com -o get-docker.sh && sh get-docker.sh"
    exit 1
fi

print_status "Docker is installed"

# Check if Docker is running
print_info "Checking if Docker is running..."
if ! docker info > /dev/null 2>&1; then
    print_error "Docker is not running. Please start Docker."
    echo "On Linux: sudo systemctl start docker"
    echo "On macOS: Start Docker Desktop from Applications"
    exit 1
fi

print_status "Docker is running"

# Check if Docker Compose is available
print_info "Checking Docker Compose..."
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not available. Please install Docker Compose."
    echo "📥 Installation: https://docs.docker.com/compose/install/"
    exit 1
fi

print_status "Docker Compose is available"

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

# Install dependencies
print_info "Installing dependencies..."

# Backend dependencies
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
cd ..

# Frontend dependencies
print_info "Installing frontend dependencies..."
cd frontend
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

# Setup database
print_info "Setting up database..."
docker-compose up -d postgres

print_info "Waiting for PostgreSQL to start..."
sleep 15

# Generate Prisma client
print_info "Generating Prisma client..."
cd backend
npx prisma generate
if [ $? -ne 0 ]; then
    print_error "Failed to generate Prisma client"
    exit 1
fi

# Run database migrations
print_info "Running database migrations..."
npx prisma migrate dev --name init
if [ $? -ne 0 ]; then
    print_error "Failed to run database migrations"
    exit 1
fi

cd ..

print_status "Database setup complete"

# Start all services
print_info "Starting all services..."
docker-compose up -d

print_info "Waiting for services to be ready..."
sleep 20

# Check service status
print_info "Checking service status..."

# Check PostgreSQL
if docker-compose exec postgres pg_isready -U postgres > /dev/null 2>&1; then
    print_status "PostgreSQL is ready"
else
    print_error "PostgreSQL is not ready"
fi

# Check Backend
if curl -s http://localhost:3001 > /dev/null 2>&1; then
    print_status "Backend is ready"
else
    print_error "Backend is not ready"
fi

# Check Frontend
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    print_status "Frontend is ready"
else
    print_error "Frontend is not ready"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "📱 Access your application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:3001"
echo "   API Documentation: http://localhost:3001/api"
echo ""
echo "🔧 Useful commands:"
echo "   View logs: docker-compose logs -f"
echo "   Stop services: docker-compose down"
echo "   Restart services: docker-compose restart"
echo "   Seed database: docker-compose exec backend npm run prisma:seed"
echo ""
echo "📊 To seed the database with sample data:"
echo "   docker-compose exec backend npm run prisma:seed"
echo ""
echo "Happy coding! 🏆"
