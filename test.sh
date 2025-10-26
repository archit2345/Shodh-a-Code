#!/bin/bash

echo "🧪 Testing Shodh-a-Code Platform..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test functions
test_endpoint() {
    local url=$1
    local description=$2
    
    echo -n "Testing $description... "
    
    response=$(curl -s -o /dev/null -w "%{http_code}" "$url")
    
    if [ "$response" = "200" ]; then
        echo -e "${GREEN}✅ PASS${NC}"
        return 0
    else
        echo -e "${RED}❌ FAIL (HTTP $response)${NC}"
        return 1
    fi
}

test_api_endpoint() {
    local method=$1
    local url=$2
    local data=$3
    local description=$4
    
    echo -n "Testing $description... "
    
    if [ "$method" = "POST" ]; then
        response=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "Content-Type: application/json" -d "$data" "$url")
    else
        response=$(curl -s -o /dev/null -w "%{http_code}" "$url")
    fi
    
    if [ "$response" = "200" ] || [ "$response" = "201" ]; then
        echo -e "${GREEN}✅ PASS${NC}"
        return 0
    else
        echo -e "${RED}❌ FAIL (HTTP $response)${NC}"
        return 1
    fi
}

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 5

# Test basic endpoints
echo ""
echo "🔍 Testing Basic Endpoints:"
test_endpoint "http://localhost:3000" "Frontend Homepage"
test_endpoint "http://localhost:3001" "Backend Health"
test_endpoint "http://localhost:3001/api" "API Documentation"

# Test API endpoints
echo ""
echo "🔍 Testing API Endpoints:"

# Test user creation
test_api_endpoint "POST" "http://localhost:3001/users" '{"username":"testuser"}' "User Creation"

# Test contest listing
test_api_endpoint "GET" "http://localhost:3001/contests" "" "Contest Listing"

# Test contest creation
test_api_endpoint "POST" "http://localhost:3001/contests" '{"title":"Test Contest","description":"A test contest","startTime":"2024-01-01T10:00:00Z","endTime":"2024-01-01T18:00:00Z"}' "Contest Creation"

# Test submission endpoints
test_api_endpoint "GET" "http://localhost:3001/submissions" "" "Submission Listing"

echo ""
echo "🔍 Testing Code Execution (Docker):"

# Check if Docker is available for code execution
if docker info > /dev/null 2>&1; then
    echo -e "Docker availability: ${GREEN}✅ Available${NC}"
    
    # Test if we can create a simple container
    if docker run --rm hello-world > /dev/null 2>&1; then
        echo -e "Docker execution: ${GREEN}✅ Working${NC}"
    else
        echo -e "Docker execution: ${RED}❌ Failed${NC}"
    fi
else
    echo -e "Docker availability: ${RED}❌ Not Available${NC}"
fi

echo ""
echo "🔍 Testing Database Connection:"

# Test database connection through backend
if docker-compose exec backend npx prisma db pull > /dev/null 2>&1; then
    echo -e "Database connection: ${GREEN}✅ Connected${NC}"
else
    echo -e "Database connection: ${RED}❌ Failed${NC}"
fi

echo ""
echo "📊 System Status Summary:"
echo "=========================="

# Check all services
services=("postgres" "backend" "frontend")
for service in "${services[@]}"; do
    if docker-compose ps "$service" | grep -q "Up"; then
        echo -e "$service: ${GREEN}✅ Running${NC}"
    else
        echo -e "$service: ${RED}❌ Not Running${NC}"
    fi
done

echo ""
echo "🎯 Next Steps:"
echo "1. Visit http://localhost:3000 to access the frontend"
echo "2. Visit http://localhost:3001/api to view API documentation"
echo "3. Create a contest and add problems"
echo "4. Test code submission and execution"
echo "5. Check the leaderboard functionality"

echo ""
echo "🏆 Testing complete!"
