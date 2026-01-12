#!/bin/bash
echo "🔧 Fixing MongoDB Connection..."

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null && ! docker ps | grep -q "mongo"; then
    echo "❌ MongoDB not running. Starting it..."
    
    # Try Docker first
    if command -v docker &> /dev/null; then
        echo "   Starting MongoDB with Docker..."
        docker run -d -p 27017:27017 --name mongo mongo:latest
        sleep 5
    else
        echo "   Please install MongoDB or Docker first!"
        echo "   Mac: brew install mongodb-community"
        echo "   Ubuntu: sudo apt install mongodb"
        exit 1
    fi
fi

# Fix .env file
cd backend
cat > .env << 'EOF'
PORT=5000
MONGODB_URI=mongodb://localhost:27017/famville
JWT_SECRET=your-jwt-secret-key-for-development
EOF

echo "✅ .env file updated"
echo "📊 Starting backend..."
npm start